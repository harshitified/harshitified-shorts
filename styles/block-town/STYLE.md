# Block Town 3D: true stories with blocky 3D people, 9:16

Chunky blocky toy people (rounded-cube heads with drawn, acting faces, box bodies, one hair or hat) living in low-poly 3D
places that are lit like a film: sunny cobbled town squares, glowing night streets, sci-fi labs, dark forests, floodlit
night cities. Giant original creatures loom when the story is spooky. Bold captions, 1-3 words, one word in colour.
Example: `example/` = **THE CITY THAT COULDN'T STOP DANCING** (Strasbourg 1518; 27 s, 22 shots). Sheet: `style-sheet.png`.

This style is ORIGINAL: its people, faces, hair, creatures and sets are our own designs. Never copy a game's avatar look,
default faces, logos, named characters or a creator's monsters, and never put a game or brand name on screen.

## 0. TOY LOOK (Harshit, 2026-12-06): brighter, more like the million-view Roblox-story Shorts
- **The engine grade is on by default**: every shot renders ~12% brighter, more saturated, with a lighter vignette and
  less grain (engine.js `toy`). People are glossy toy plastic; creatures stay matte and dark. Pass `{ toy: false }` in a
  look only for one deliberately gloomy shot.
- **Daylight first.** Open and tell the first half in bright daytime places: `suburbDay(E)` (pastel porch houses, blue
  sky, green lawns), `schoolYard(E)` (red-brick school with a clock, yard, swings, slide, hoop, flagpole), `townSquare`
  day. Save night, fog and dark forest for the turn and the horror beats (night should arrive as the story darkens, not
  from frame 1). Aim for at least half the shots in daylight.
- **Bright, clean colours.** Primary-colour outfits (blue, yellow, red, green, purple hoodies and tees), bright roofs and
  doors, saturated grass. No muddy browns as a main colour.
- Still our own originals: no Roblox avatars, default faces, logos, UI or studs, and no named game characters.

## 0b. CHARACTER MODEL v2 (Harshit, 2026-12-12: "The character model quality has degraded a lot it just looks like cheap low grade ai slop")
`core/blocky.js` v2 replaced the v1 people (same API, every old shot still works):
- **Faces**: drawn at 512 px and wrapped onto the head's rounded front (no flat floating plane): big eyes with a coloured
  iris (`look.eyeCol`, else picked from the skin), pupil and two catchlights, a thick upper lid, tapered brows in the hair
  colour, a small nose, filled open mouths with tongue/teeth, soft cheek flush.
- **Hair** hugs the head (rounded shell + fringe/sides/back); `curly` is one cohesive afro mass, not a pile of balls; no
  slab "brims". **Hands** are mittens with a thumb; a neck and small ears; satin (not glassy) materials.
- **Soft toon outline** on every body part (`look.outline: false` to switch it off for one person).
- **engine.js** adds an FXAA pass, so software renders no longer have jagged edges.
- **Framing**: the model is a toy; never frame a head bigger than ~45% of the frame width. Medium close-ups (head + shoulders,
  camera >= 1.6 m from the face at fov 44-50) read best; extreme close-ups expose the blockiness.
- QA: check one close-up and one crowd frame full size; faces must show irises and the outline must not look broken.

## 0c. CAMERA KIT (Harshit, 2026-12-13: "Can you use this type of camera movements and animations?", from a reference reel)
The big Roblox-story Shorts never hold a plain glide. `example/src/core/camkit.js` gives every shot their camera grammar;
`example/src/shots.js` uses it in every shot (copy those patterns). In `buildShots`: `const R = rigShooter(E, cam);` then per
shot `R(set, M.<move>({...}, eio(k)), LOOK, t, blit, { lt, d, dutch, handheld, punch, whipIn, whipOut })` instead of `shoot()`.
- **Moves** (`M.*`): `pullBack` (the OPENER: tight on the hook face, rockets back with `eo(k)` to reveal the place), `topDown`
  (god's-eye straight down, sinking + spinning), `craneToTop` (from a face straight up into the sky looking down: "alone for
  miles"), `orbit` (arc round a person or group), `ground` (lens on the floor at y 0.2-0.6 looking up, fov 60-70), `ots`
  (over the shoulder of A onto B: give both people `faceTo()` each other, A and B >= 2 m apart), `follow` (camera backs away in
  front of someone walking), `dolly` (plain move).
- **Touches** (last argument of R): `handheld` float is ON by default (1; 2-3 for panic beats, 0 only for a locked-off gag);
  `dutch` tilt 4-12 deg on most shots, alternating sides; `punch: { at, amt: 1.15 }` snap zoom on the key word (shot-local
  time); `whipOut: ±1` on the last 0.16 s of a shot + `whipIn` with the SAME sign on the next = a whip-pan cut with motion smear.
- **Rhythm per ~10 s of film**: at least 1 god's-eye or crane-to-top, 1 ground lens, 1 orbit, 1 over-the-shoulder or follow,
  1 whip-pan pair and 1 snap zoom; never the same move twice in a row. Frame 0 is a `pullBack` start (or a topDown for a
  spectacle hook) and still obeys FIRST FRAME and LOOP.
- **Animation**: nobody stands still. `alive(p, t, seed, state)` adds breathing, sway, arm drift and blinks to anyone not
  walking/dancing; `gesture('wave'|'shrug'|'point'|'handsUp'|'chin'|'armsOut', t)` for talking beats; walks swing the arms.
- Still respect 0b: a head never wider than ~45% of the frame, close-ups >= 1.6 m from the face at fov <= 52 (the wide 60-70
  lenses are for ground and crowd shots only). Overhead shots: aperture 0 (no blur). Keep cameras out of string lights (y ~4.3).

## 1. Rules
- **People are real 3D.** Every person is a `Blocky`: it turns (`turn`, `faceTo`), walks, runs, sits, dances, waves,
  and casts real shadows. Faces are drawn on the head and change on the beat.
- **Faces do the acting.** `grin` / `laugh` for the fun, `shock` / `scared` on the reveal, `worried` + `sweat` for trouble,
  `sly` / `smug` when someone has an idea, `tired` / `dizzy` when it all goes wrong. Blink with `blink(t)`.
- **Bodies act too.** Arms up for joy or panic, a hand to the chin to think, `dance()` for crowds, `legs: 'sit'` to flop.
- One outfit + one hair or hat per character; the same look all video. Crowds = many `Blocky` with `townLook(i)` mixes.
- **Light sets the mood.** Day = bright blue sky, crisp sun. Sunset = orange sky, warm string lights. Night = deep blue, every
  lamp, window and ring glows (bloom). Spooky = dark forest fog, a red sky glow, glowing creature eyes.
- **Creatures** (`Lanky`, `Brute`) are big, slow and silhouetted: glowing eyes, maybe a grin. Never blood, gore or wounds.
- Camera always moving, using the CAMERA KIT (section 0c): god's-eye spins, ground lenses, orbits, over-the-shoulder, whip pans, snap zooms, handheld + dutch. New shot every 0.8-2.3 s.
- **Captions** (`core/captions.js`): 1-3 words, white Inter Black with a heavy black edge + drop shadow, ONE word coloured,
  y 1330. Colour code: yellow = the key word, purple `{p}` = mystery, green `{g}` = place / nature, red `{r}` = danger,
  cyan `{c}` = science. Big reveal words go on their own second line in CAPITALS: `"stepped out of the / *{p}darkness"`.
- Story shape: open on the strangest true fact, shown at once; then set the scene; one picture per clause; reaction shots;
  end on a line that loops back to the start (every Short loops: see section 4b).
- Narration: THE CHANNEL NARRATOR (Harshit, 2026-12-14): `python3 tools/voice_clone.py .` instead of voice.py (same outputs), script.json `"voice": "narrator", "speed": 0.82` (tempo 0.78-0.88), numbers spelled out. Music: the channel track `audio/bg.mp3` ("Numbers" by TEMPOREX; credit in audio/CREDIT.md).
  Sounds: `whoosh` on cuts, `boing`, `pop`, `ding`, `thud`, `tock`, `zip`, `chirp`.
- True stories only, checked against good sources and listed in `script.json` "sources".

## 2. Engine map (`example/src/`)
| file | gives you |
|---|---|
| `core/engine.js` | `makeEngine` (tone curve, soft shadows, bloom, depth of field, saturation), `camera(fov)` |
| `core/blocky.js` | `new Blocky(look, { scale })` (`.at(x,y,z)`, `.turn(deg)`, `.faceTo(x,z)`, `.set(state)`), `drawFace(g, state, look)`, `CAST` (8 ready looks), `SKINS`, `roundedBox()`; creatures `new Lanky({ height, col, eye, grin })` `.set({ phase, walk, reach, grin, headTilt })` and `new Brute({ height, col, eye })` `.set({ phase, walk, jaw, arms })` |
| `core/sets.js` | `townSquare(E, { time: day│sunset│night, stage })`, `suburbDay(E, { time: day│sunset })`, `schoolYard(E, { time: day│sunset│night })`, `suburbNight(E)`, `lab(E)` (`.teleporter`, `.console`), `darkForest(E, { glow, fog })`, `nightCity(E)` (`.cars`); pieces `timberHouse, autumnTree, pine, stringLights, streetLamp, policeCar, floodTower, teleporter, console3D`; textures `TX.cobbles/timber/roof/road/pavement/plate/panels/litter/tiles/windows`. Every set returns `{ scene, sun, update(t) }`: call `update(t)` each frame |
| `core/world.js` | shared pieces: `sky, clouds, sunlight, tree, wire, car, fence, signBoard, mat, canvasTex, snapshot` |
| `core/props.js` | `house()` (porch house), `desk`, `poster(lines)`, `parcel`, `signpost` |
| `core/camkit.js` | CAMERA KIT (0c): `rigShooter(E, cam)` → `R(set, rig, look, t, blit, fx)`; moves `M.pullBack/topDown/craneToTop/orbit/ground/ots/follow/dolly`; `handheld`; `alive(p, t, seed, state)`, `gesture(name, t)` |
| `core/captions.js` | the caption look + `captionText(text, x, y, scale)` |

**Blocky look**: `{ skin, shirt, outfit: tee│hoodie│shirt│jacket│uniform│coat│dress, accent, under, tieCol, pattern: none│stripes│plaid│star│number, number, pants, shoes, sleeves: long│short, hair: none│buzz│spiky│swoop│bob│long│curly│bun, hairCol, hat: none│cap│beanie│ranger│top│helmet│hood, hatCol, face: [glasses, mustache, beard, freckles, blush, bandage] }`.
**Blocky state**: `{ mood: neutral│happy│grin│laugh│shock│scared│worried│angry│sad│smug│sly│tired│dizzy, look: [dx, dy], blink, talk, sweat, tears, armL / armR: [raise°, out°] (0 = down, 90 = forward, 180 = up), legs: stand│walk│run│sit, phase, lean, turn (adds to .turn), headYaw, headTilt, bob, jump }`.
People are 2.15 m tall to the top of the head; seated people drop 0.38 m. Faces read best from the front, within ~60°.

**Set layouts**: town square open area x -7..7, z -14..6 (stage at z -9, top y 0.92). Night suburb: road z 0, sidewalk
z -5 (y 0.12), houses z -12. Lab: teleporter at (0, 0, -4), console (-4, 0, -6). Forest: path along -z, clearing (0, 0, -8).
Night city: fenced ring r 5 around (0, 0, -4), police cars on r 9. Day suburb: same layout as the night suburb. School yard: open
asphalt x -9..9, z -9..6; school front face z -12 (door x 0, clock y 7.4, sign y 5.6); swings (-6, 0, -3); slide (6, 0, -4);
hoop (9, 0, 1) facing -x; flagpole (-9, 0, -10).

## 3. Shot anatomy (see `example/src/shots.js`)
Build every set once at the top and give each set its own people (a `Blocky` lives in one scene). Per shot: place
people with `.at()` + `.turn()` (set `.turn()` every shot: it persists), `set()` or `dance()` them from `t`, then
`shoot(set, camFrom, camTo, lookFrom, lookTo, k, LOOK, t)` (moves the camera, runs `set.update(t)`, renders with depth of
field), `blit()`, then any 2D overlay. Cues go on the word (`cue(Wd('worse', 11), 'thud')`).
Looks: `DAY { bloom 0.3 }`, `DUSK { bloom 0.45, warm 0.04 }`, `NIGHT { bloom 0.6, threshold 0.72 }`; crowds and aerials use fov 44-50.

## 4. QA pitfalls
- **Frame 0 is the cover.** Instagram and Facebook use the first frame as the Reel's default cover, so a Short never starts
  from black: no fade-in (main.js only fades out at the end), and the first shot is already well lit and readable at t = 0,
  showing the hook picture. Check `node tools/capture.mjs frames review/cover 0` before the final render.
- **The camera must never sit inside a person or a crowd.** In crowd shots put the camera above head height (y > 2.6) or
  outside the crowd's ring; check every punch-in frame.
- **Turns persist**: a person turned in one shot keeps facing that way; call `.turn()` in every shot.
- String lights hang at y ~4.3 in the town square: a camera at that height gets blurry bulbs in its face.
- Night lights: use at most 2-4 real point/spot lights per set (software rendering slows down); everything else glows by
  emission + bloom. If a night frame blows out to white, lower `bloom`, raise `bloomThreshold`, or dim the emitters.
- Narrow 9:16 frame: two people more than ~1.2 m apart at 3-4 m fall out of frame; widen the fov or move them closer.
- Rendering without a GPU: `SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024'` for QA, `res=0.75 FPS=30` for the final (about
  1 s per frame for crowd shots).

## 4b. LOOP (Harshit, 2026-12-07): every Short ends where it starts
- No fade at either end: main.js has no fade-in (frame 0 is the cover) and, since 2026-12-07, no fade-out.
- The last line is an unfinished lead-in that the first line completes ("...and that's why, to this day," → "In this town, you
  never ..."). `"outro": 0.3`, no gap above 0.3 s before it, no sting on the last frame.
- The last shot is in the opening shot's set and light, with the same characters, the camera ending near the frame-0 position, so
  the replay cut looks like a normal cut. tools/mix.py crossfades the music's last 0.35 s into its first (`"loop": true` default).
- QA: `node tools/capture.mjs frames review/loop "<duration - 0.05>,0"` and compare the two frames.

## 4c. NEW INFO EVERY 5-6 S (Harshit, 2026-12-07)
- Lines that teach the viewer something new carry `"new": "..."` in script.json; `python3 tools/beats.py .` (after voice.py) must
  print NEW-INFO CHECK OK: no stretch over 6 s without new info. Each new beat also gets a visual change (cut, prop, badge).

## 4d. CUSTOM COVER (Harshit, 2026-12-07)
- `buildShots` returns `{ shots, cues, cover }`, where `cover = { note, draw(blit) { ...set people..., shoot(set, camPos, camPos, target, null, 0, look, 0); blit(); } }`
  is a still composed only for the cover: a big emotional face + the story's object/threat, no captions or 2D overlays.
- `SOFTWARE_GL=1 QS='&res=1&aa=0&shadow=2048' node tools/capture.mjs cover renders/cover_raw.png`, then write `cover.json`
  (text, text_y, arrow/circle, tag; see the top of tools/cover.py) and run `python3 tools/cover.py .` → renders/cover.jpg.
- Rules (words, safe zones, check at feed size): story-refs/PLAYBOOK.md "CUSTOM CLICKABLE COVERS".

## 5. Start a video in this style
`cp -R <this folder>/example ~/faceless-shorts/<short-name>` (the skill's `new_video.sh` only knows its built-in styles),
then `mkdir -p renders review`, write `script.json` and `src/shots.js`, and continue with the skill's normal steps
(voice.py, words.py, capture check / cues / mix / sheet / video). `node tools/capture.mjs stylesheet ../style-sheet.png`
re-renders this style sheet from `src/sheet.js`.
