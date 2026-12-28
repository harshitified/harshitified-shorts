"""NEW-INFO CHECK (Harshit, 2026-12-07): the viewer must learn something new at least every 5-6 seconds, or they swipe.

Every line in script.json that tells the viewer something NEW gets a "new" field: a few words naming what they learn
(a town detail, a character, a cost, an escalation step, a clue, a reveal, the twist, a new question).
Lines that only react, repeat or pad get no "new" field.

    python3 tools/beats.py .        (run after voice.py; needs data/lines.json)

Prints the beat map and FAILS (exit 1) when any stretch between two new-info beats, or from the last one to the end,
is longer than MAX seconds (default 6.0; the target is about 5). Also flags two "new" notes that say the same thing.
"""
import json, sys
from pathlib import Path

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
MAX = float(sys.argv[2]) if len(sys.argv) > 2 else 6.0
script = json.loads((P / 'script.json').read_text())
timing = json.loads((P / 'data/lines.json').read_text())
lines, dur = timing['lines'], timing['duration']
beats = []
for i, ln in enumerate(script['lines']):
    note = (ln.get('new') or '').strip()
    if note and i < len(lines): beats.append((lines[i]['start'], i, note))
if not beats:
    print('FAIL: no line has a "new" field. Tag every line that tells the viewer something new.'); sys.exit(1)

bad, seen = [], {}
prev_t, prev_note = 0.0, 'start'
print(f'{"time":>7}  {"gap":>5}  line  new info')
for t, i, note in beats:
    gap = t - prev_t
    flag = '  <-- TOO LONG' if gap > MAX else ''
    if gap > MAX: bad.append(f'{prev_t:.1f}-{t:.1f} s ({gap:.1f} s) between "{prev_note}" and "{note}"')
    key = note.lower()
    if key in seen: bad.append(f'line {i} repeats the new info of line {seen[key]}: "{note}"')
    seen[key] = i
    print(f'{t:7.2f}  {gap:5.2f}  {i:4d}  {note}{flag}')
    prev_t, prev_note = t, note
tail = dur - prev_t
if tail > MAX: bad.append(f'{prev_t:.1f}-{dur:.1f} s ({tail:.1f} s) after the last new info "{prev_note}"')
gaps = [b[0] - a[0] for a, b in zip([(0.0,)] + beats[:-1], beats)]
print(f'\n{len(beats)} new-info beats in {dur:.1f} s: one every {dur / len(beats):.1f} s on average, longest gap {max(gaps + [tail]):.1f} s (limit {MAX:.1f} s)')
if bad:
    print('FAIL:'); [print('  -', b) for b in bad]
    print('Fix: cut or merge the lines in that stretch, or replace a reaction/repeat line with one that adds a detail, a clue, a step or a question.')
    sys.exit(1)
print('NEW-INFO CHECK OK')
