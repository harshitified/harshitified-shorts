"""THE CHANNEL NARRATOR (Harshit, 2026-12-14): narration in the channel's own narrator voice, cloned zero-shot from
audio/narrator/prompt.wav with ZipVoice (sherpa-onnx; all model files come from GitHub releases, ~165 MB, once).

  python3 tools/voice_clone.py .            script.json -> data/narration.wav + data/lines.json (same as voice.py)
  python3 tools/voice_clone.py --test "Some text" out.wav

It is the faceless-shorts skill's voice.py with the synthesis swapped: the same sentence grouping, cut finding, "lead",
"gap", "outro" and lines.json, so words.py, beats.py and mix.py work unchanged. Run it INSTEAD of voice.py.
script.json "speed" here = tempo relative to the narrator's natural pace (which is fast, ~5 spoken words/s):
0.82 (range 0.78-0.88) lands on the channel's 3.2-3.6 words/s. Each sentence is generated at its natural speed and then
time-stretched with ffmpeg's rubberband (pitch kept); ZipVoice's own speed knob drops words below 1.0, so never use it.
"""
import glob, json, os, re, subprocess, sys, tempfile, types, urllib.request
from pathlib import Path
import numpy as np

HOME = Path(os.environ.get('FACELESS_HOME', Path.home() / '.faceless-shorts'))
ZDIR = HOME / 'zipvoice'
REL = 'https://github.com/k2-fsa/sherpa-onnx/releases/download'
MODEL = 'sherpa-onnx-zipvoice-distill-int8-zh-en-emilia'
SR = 24000
HERE = Path(__file__).resolve().parent


def pip(pkg):
    for extra in ([], ['--break-system-packages']):
        if subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', pkg] + extra).returncode == 0: return
    raise SystemExit(f'could not install {pkg}')


def ensure():
    try: import sherpa_onnx  # noqa
    except ImportError: pip('sherpa-onnx')
    try: import phonemizer, espeakng_loader  # noqa  (kokoro-onnx brings these)
    except ImportError: pip('kokoro-onnx')
    ZDIR.mkdir(parents=True, exist_ok=True)
    if not (ZDIR / MODEL / 'encoder.int8.onnx').exists():
        print('downloading ZipVoice (once)...', flush=True)
        tb = ZDIR / f'{MODEL}.tar.bz2'; urllib.request.urlretrieve(f'{REL}/tts-models/{MODEL}.tar.bz2', tb)
        subprocess.run(['tar', 'xjf', str(tb), '-C', str(ZDIR)], check=True); tb.unlink()
    if not (ZDIR / 'vocos_24khz.onnx').exists():
        urllib.request.urlretrieve(f'{REL}/vocoder-models/vocos_24khz.onnx', ZDIR / 'vocos_24khz.onnx')


def find_prompt(project=None):
    cands = ([Path(project) / 'audio/narrator'] if project else []) + [HERE.parent / 'audio/narrator',
             Path.home() / 'harshitified-shorts/audio/narrator', Path('/home/claude/harshitified-shorts/audio/narrator')]
    for c in cands:
        if (c / 'prompt.wav').exists() and (c / 'prompt.txt').exists(): return c / 'prompt.wav', (c / 'prompt.txt').read_text().strip()
    raise SystemExit('audio/narrator/prompt.wav + prompt.txt not found (copy them from the repo into the project)')


class Narrator:
    def __init__(self, project=None):
        ensure()
        import sherpa_onnx
        from phonemizer.backend.espeak.wrapper import EspeakWrapper
        import espeakng_loader
        EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
        from phonemizer.backend import EspeakBackend
        self.sh = sherpa_onnx
        self.be = EspeakBackend('en-us', preserve_punctuation=True, with_stress=True)
        D = ZDIR / MODEL
        self.vocab = set(l.split('\t')[0] for l in (D / 'tokens.txt').read_text(encoding='utf-8').split('\n') if l)
        cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(zipvoice=sherpa_onnx.OfflineTtsZipvoiceModelConfig(
            tokens=str(D / 'tokens.txt'), encoder=str(D / 'encoder.int8.onnx'), decoder=str(D / 'decoder.int8.onnx'),
            vocoder=str(ZDIR / 'vocos_24khz.onnx')), num_threads=max(1, os.cpu_count() or 2)))
        self.tts = sherpa_onnx.OfflineTts(cfg)
        pw, self.ptext = find_prompt(project)
        import soundfile as sf
        px, self.psr = sf.read(str(pw), dtype='float32')
        self.px = (px.mean(1) if px.ndim > 1 else px).tolist()

    def ph(self, text):   # espeak IPA, one token per character (the model's English tokens)
        return [c for c in self.be.phonemize([text], strip=True)[0] if c in self.vocab]

    def say(self, text, tempo=0.82):
        if re.search(r'\d', text): print(f'WARNING: digits in {text!r}: spell numbers out in words (digits garble this voice)', flush=True)
        g = self.sh.GenerationConfig(); g.reference_audio = self.px; g.reference_sample_rate = self.psr
        g.reference_text = self.ptext; g.speed = 1.0; g.num_steps = 4; g.tokens = [self.ph(self.ptext), self.ph(text)]
        a = self.tts.generate(text, g); x = np.asarray(a.samples, dtype=np.float32); sr = a.sample_rate
        with tempfile.TemporaryDirectory() as td:   # stretch (pitch kept) and resample to 24 kHz
            import soundfile as sf
            sf.write(f'{td}/i.wav', x, sr)
            af = f'rubberband=tempo={tempo}' if abs(tempo - 1) > 1e-3 else 'anull'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{td}/i.wav', '-af', af, '-ar', str(SR), '-ac', '1', f'{td}/o.wav'], check=True)
            y, _ = sf.read(f'{td}/o.wav', dtype='float32')
        return y


def run_voice_py(project):
    """the skill's voice.py with Kokoro swapped for the narrator"""
    skill = sorted(glob.glob(str(Path.home() / '.claude/skills/**/faceless-shorts/scripts/voice.py'), recursive=True))
    if not skill: raise SystemExit('faceless-shorts voice.py not found')
    S = json.loads((Path(project) / 'script.json').read_text()); tempo = float(S.get('speed', 0.82))
    if tempo > 1.0: print(f'note: "speed" {tempo} is a Kokoro value; the narrator uses tempo 0.78-0.88 (0.82 default)'); tempo = 0.82
    N = Narrator(project)

    class Kokoro:   # the interface voice.py expects: create(text, ...) -> (samples, sr)
        def __init__(self, *a, **k): pass
        def create(self, text, **k): return N.say(text, tempo), SR
    sys.modules['kokoro_onnx'] = types.SimpleNamespace(Kokoro=Kokoro)
    sys.path.insert(0, str(Path(skill[0]).parent))
    import voice as V
    V.ensure_models = lambda: None
    sys.argv = ['voice.py', str(project), '--voice', 'narrator', '--speed', str(tempo)]
    V.main()


if __name__ == '__main__':
    if len(sys.argv) >= 4 and sys.argv[1] == '--test':
        import soundfile as sf
        sf.write(sys.argv[3], Narrator().say(sys.argv[2]), SR); print('wrote', sys.argv[3])
    elif len(sys.argv) == 2:
        run_voice_py(sys.argv[1])
    else:
        print(__doc__)
