# Channel background music

`bg.mp3` = "Numbers" by TEMPOREX (since 2026-12-13; Harshit has the artist's permission to use it on the channel).
The track is ~2:02 long (audible to 2:02.2). tools/mix.py trims the silent tail and loops it with a 1.5 s crossfade, so it
covers any Short length.

## The credit block (paste exactly; it REPLACES the old four NCMFYT lines)
Wherever a task or prompt says "the four credit lines" / "the credit lines from audio/CREDIT.md", use this block instead:

    Music: "Numbers" by TEMPOREX (used with permission)

Every YouTube description, Instagram caption and Facebook description of a NEW Short includes it.
Use in script.json: "music": "audio/bg.mp3", "music_start": "auto", "music_db": -24, "loop": true.

## Older Shorts (published up to 2026-12-13 PM) used a different track
Those Shorts used "Liminal Space × Dreamcore × Backrooms" by NCMFYT (Creative Commons), whose required credit is:

    Music provided by NCMFYT
    Mix: affection core, c152, psylokid - field
    Watch on YouTube: https://bit.ly/4aLfDFZ
    Stream: https://band.link/dark_ambient

A weekly compilation that contains ANY Short published on or before 2026-12-13 must include those four NCMFYT lines too
(plus the TEMPOREX line if it also contains newer Shorts).

# Channel narrator voice (since 2026-12-14)
`audio/narrator/prompt.wav` (+ `prompt.txt`, its transcript) is the channel narrator's voice sample, provided by Harshit, who
has permission to use the voice. `tools/voice_clone.py` (Block Town example) clones it for every new narration.
`sample-fast.mp3` is a second sample of the same voice at 1.3x speed (kept for reference; not used as the prompt).
