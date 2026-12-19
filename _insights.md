# _insights.md: growth research (read before every Short)

## Date and window
- Written **2026-12-18 (Fri) ~13:10 UTC** by the Mon/Wed/Fri research run (previous run: 2026-12-16 ~13:10 UTC).
  Benchmark window: Shorts published **2026-12-11 12:00 to 12-18 UTC**: 8 searches, 341 candidates with stats, the size and age of 78
  channels, and the uploads of 13 channels (`swipe.py` on 164 videos).
- Our numbers: public counts at ~12:50 UTC 12-18. Analytics reaches 12-15, so retention exists for the first 8 rotation Shorts.
- **New this run: real retention curves.** The Zapier GET action also reaches `https://youtubeanalytics.googleapis.com/v2/reports`
  (read-only). Use it every run: `ids=channel==MINE`, metrics `audienceWatchRatio,relativeRetentionPerformance`, dimension
  `elapsedVideoTimeRatio`, filter `video==ID`; also `engagedViews` by `video`. Our auto-captions: `/youtube/v3/captions`, then `/captions/ID?tfmt=srt`.
- **What changed since 12-16:**
  1. **Chase the Rumor, test 1 missed:** Secret Santa is at 1,125 after 36 h (win line 2.5K). Test 2 is the next B Short.
  2. Nothing else lifted. Claw 1,271 (47 h), Bad News 1,254 (23 h), Moon 1,128 (12 h). Rumor has stopped at 3,836.
  3. **We now know where viewers leave: the first 15 seconds.** A third of those still there at second 2 are gone by second 15, then it flattens. See "ONE fix".
  4. Retention can't be the whole story: Battery held viewers longer than Rumor (108 s, 70%) and still stopped at 1,139.

## Trends right now (deep-research, 2 researchers)
- **"In this town the monster dances first"** is the fresh TikTok version of our opening: 62 creators in 7 days vs 5 the week before, 14.7M views,
  10.4M of them from one video. It may already be cooling. The town-rule + performance shape is usable, the red monster is not.
  https://virlo.ai/trends/in-this-town-the-monster-dances-first
- **"...everybody goes out partying except me"** is still marked Fading. https://virlo.ai/trends/2026-12
- **Our music is on trend:** TEMPOREX "Numbers" is listed as the eerie track behind "In This Town" stories. https://www.socialpilot.co/blog/tiktok-trends&
- **Dates:** longest night **12-21**; the full moon of **12-23/24** is the closest since 2018; Christmas; New Year's Eve. (Our Moon Short ran 12-18 AM,
  so don't do another moon.) https://nationalgeographic.com/science/article/december-2026-night-sky-events
- **Games:** The Hob is cooling but not dead (49K now, 95K peak). Survive the Liminal Train has ~15K playing. https://www.rotrends.com/game/10774954920/Horror-Stories-The-Hob ·
  https://rowatcher.com/games/10777508357/survive-the-liminal-train
- **Policy:** no strategy-changing news found since 12-01. YouTube's monetisation page allows recurring characters if each video has its own
  storyline, and not the same situation with the same outcome. https://support.google.com/youtube/answer/1311392 · The 2027 partner figures are confirmed:
  https://blog.youtube/news-and-events/youtube-partner-program-updates-2027-new-opportunities-earn/

## The benchmark: top 20 of the window (data only, never to reuse)
126 sampled Shorts are at 1M+ and 31 at 5M+ (all languages; the table is the English-language stories). "x med" = views ÷ the channel's median in this
sample ("prev" = earlier run, "–" = not sampled).
| # | Title (data only) | Views | Len | Engine → our format | x med |
|---|---|---|---|---|---|
| 1 | Your Name Picks Your Girlfriend (TeamDeam) | 17.9M | 2:54 | B, name rule | ~5x prev |
| 2 | Everything's Fine 🚪 (PurpleHat) | 15.0M | 2:22 | uncanny "thing" | 25x |
| 3 | **The Pit Always Keeps One 🕳️** (PurpleHat) | 14.8M in 2 days | 2:17 | town pit, D/A | **25x** |
| 4 | **The Zombie Apocalypse 🧟** (Kinto) | 12.0M | 2:39 | world event, A | **278x** |
| 5 | The SAVANNA 🌳 (Adrsh) | 10.1M | 2:51 | world as one place | – |
| 6 | **Night World 🌌** (Ghally) | 8.7M in 2 days | 2:41 | world as one condition, A/D | **217x** |
| 7 | Names Share ONE Letter, NEVER Date (TeamDeam) | 8.7M | 2:57 | B, name rule | ~3x prev |
| 8 | Only Love the SAME First Letter (TeamDeam) | 8.6M | 2:58 | B, name rule | ~3x prev |
| 9 | DADS FIGHT! (Tanner) | 8.3M | 2:28 | family comedy | – |
| 10 | The Superhero She Hates 🥀 (Dino Rants) | 7.3M | 2:57 | B, secret identity | – |
| 11 | Third Side 🟡 (PenguRuckus) | 6.7M | 2:47 | **two sides** | – |
| 12 | You Pick a Door When You Turn 12 (Kip) | 6.7M | 2:50 | D | – |
| 13 | First LETTER Decides How FAST You Run (TeamDeam) | 6.6M | 2:56 | name rule | ~2x prev |
| 14 | If Her Name Is LONGER Than Yours (TeamDeam) | 5.8M | 2:55 | B, name rule | – |
| 15 | The Corruption 🦠 (Baseplate) | 5.5M | 2:43 | world event | – |
| 16 | Noob Or Pro 🥹 (PenguRuckus) | 5.5M | 2:58 | sorted into two | – |
| 17 | In This Town, Nobody Ever Gets Hurt (Kip) | 5.5M | 2:52 | D | – |
| 18 | Your Name Is Your Lives (TeamDeam) | 5.2M | 2:57 | name rule | – |
| 19 | Your Name Picks Who You Date 💘 (CheeseBollz) | 4.8M | 2:58 | B, copy of #1 | 29x |
| 20 | Short Names Get the DAY, Long Names the NIGHT (TeamDeam) | 4.6M | 2:54 | **two sides** + names | – |

**10x+ outliers from small channels (the strongest signal):**
| x med | Views | Channel (median, age) | Title | What it is |
|---|---|---|---|---|
| **389x** | 3.2M | Lore Pocket (8K, 11 days old) | one hit on the No Pain Feeler Guy | town fixture, funny |
| **278x** | 12.0M | Kinto (43K, 8 weeks) | The Zombie Apocalypse | world event |
| **258x** | 2.1M | Lore Pocket | every Friday, the ground sings | town fixture |
| **217x** | 8.7M | Ghally (40K, 2 months) | Night World | whole world = one condition |
| **178x** | 7.7M | Kinto | The Storm ⚡ | whole world = one force |
| **104x** | 3.4M | Loremaxing (32K, 4 weeks) | The Leviathan | sea giant |
| **79x** | 2.0M | DarkX Halls (25K, 2 weeks) | Everyone SWEARS except me | everybody but me (1 of 20 tries) |
| **78x** | 3.1M | Ghally | Hatch World 🥚 | whole world = one condition |
| **77x** | 1.0M | Talezyy (13K) | Everyone Is White Except Me | everybody but me (1 of 12 uploads) |
| **39x** | 1.5M | BloxBurgFilms (40K, 3 weeks) | Kids raised by the Forest | upbringing |
| **35x** | 1.4M | Fizzi (39K, 8 days) | You Take a Piece of the Monster When You Turn 12 | town rite |
| **26x** | 4.0M | Storybyblues (155K, 8 days) | PART2: never stop dancing | flipped sequel |
| **17x** | 538K | Loremaxing | Shadow vs Light | **two sides** |
- **Whole-world-as-one-thing** is the strongest engine of the week: Night World, Hatch World, Storm, Zombie and Leviathan (78-278x, three small channels).
- **Two sides** keeps recurring on unrelated channels: Third Side 6.7M, Short/Long Names 4.6M, Pencils vs Erasers 61x (12-16 run), Shadow vs Light 17x,
  Land boys vs Water girls 557K (3.4x). → trial, see "Queued next fix".
- **Fading or weak:** TeamDeam's newest name rules get 2.0-2.7M against 5-18M last week (they are only 1-2 days old). CheeseBollz copied the
  engine: one 4.8M, then 10K-257K. Brixy's "Part 2" got 0.2x. **Copying someone's engine late does not work.**
- **Length doesn't separate winners:** the small-channel outliers run from 1:06 to 2:58. **Engagement (1M+):** median 17 likes and 0.11 comments per 1,000 views.

**The uncomfortable comparison: our floor, not just our ceiling, is low.** Brand-new channels in this niche, before their first hit, got roughly 5-60K on an ordinary
Short (Kinto 9-59K, Loremaxing 5-45K, Lore Pocket 5-42K, Ghally 14-70K, with no big audience yet). Ours get ~1.25K, and none of 47 has passed 3.9K. These channels were
picked *because* they later had a hit, so the gap is flattered. Still, "we're small and new" does not explain it, and neither do premises: 47 different
ones landed in the same place. **Whatever holds us back is something all our Shorts share.** Shared: how we open (measured, below), our own look, the
narrator, API uploads. Made-for-kids, language, category and region settings were checked and match the benchmark: not the cause.

## Format scoreboard (vs the old template)
| format | Shorts | views (age) | median | best | avg view % / s | change since 12-16 |
|---|---|---|---|---|---|---|
| A giant + game | 3 | 1,089 · 1,439 · 1,271 (47 h) | 1,271 | 1,439 | 47%, 59% / 79, 92 s | still on the floor, weakest retention |
| B crush / social rule | 3 | **3,836** · 1,139 · 1,125 (36 h) | 1,139 | **3,836** | **68%, 70% / 105, 108 s** | best retention; Santa missed |
| C I'm the monster | 3 | 1,227 · 1,235 · 1,128 (12 h) | 1,227 | 1,235 | 64%, 66% / 100, 103 s | steady retention, no lift |
| D perfect town, dark cost | 3 | 1,039 · 1,239 · 1,254 (23 h) | 1,239 | 1,254 | 60%, 61% / 96, 94 s | no lift |
| **all rotation** | 12 | | **1,231** | 3,836 | 61% | |
| old template | 35 | | 1,306 | 3,419 | 60% | |
- **Did a format lift us off the floor? No.** Twelve rotation Shorts, one lift (Rumor), median unchanged. With 3 per format it's still early to rank them on views. Retention ranks
  them consistently (2 Shorts each): **B > C > D > A.** No format is dropped yet (the rule needs 4).
- **Ruled out as the lever, on their own:** titles, roblox tags, length, whole-town scale, formats, self-check traits, AM vs PM slot (medians 1,230 vs 1,314), and the
  new narrator and music of 12-14 (no lift, and no harm to retention).
- **Correction to 12-16:** "95 s+ average view looks necessary" got weaker. Of the 9 measured 2:20+ Shorts at 95 s+, five sit at 1.0-1.2K. It's still a good floor to aim for, not a lever.
- **Engaged views:** 56% of our views count as "engaged" (44% to 65%); the rest left almost at once. That is ~720 engaged viewers per Short. The share doesn't
  predict views either (Rumor 53%). There is no public benchmark for this number.

## What viewers are saying (yt-comment; read-only)
- **Triage: 0 questions, 0 corrections, 0 bait, 0 new reactions.** The last 5 Shorts (12-16 AM to 12-18 AM) have no viewer comment at all, only our pinned one.
- The best so far is still the viewer who **played the I Spy game** against the eye. Pin a move to make, not an opinion to give.
- The benchmark gets only 0.11 comments per 1,000 views, so at 1.2K views silence is normal. Don't read it as dislike.

## What the best Shorts do that we don't (most important first)
1. **They can't be average at the start.** (Inference: we can't see their curves.) Ours are: at seconds 10-15 we score ~0.54 against YouTube videos of similar length (0.5 is typical), but 0.86 at the end.
   We tell good stories to the people who stay.
2. **The whole world is ONE thing** you can name in two words (Night World, The Storm, Hatch World). Ours are rules with conditions attached.
3. **One plain sentence, one idea.** "Every Friday, the ground sings." Ours average 2 clauses and a threat.
4. **The world splits into two sides.** Still never tried by us.
5. **They chase their own winner, not someone else's.** Only once so far for us, and it missed.

## This run's ONE fix: A PERSON BY SECOND 5 (from 2026-12-19 AM, every format)
**Right after the rule, show one named person it has already happened to, with the result on screen, by second 5. No place names, timetables, scenery or
how-it-works before second 15.**
- **Evidence (15 retention curves, the first we've had):** people leave fastest in seconds 2-5 (4.6% of the second-2 audience per second), then 2.7% (seconds 5-10), 1.6% (10-15) and 0.7% (15-30).
  A median of 66% of them are left at second 15. The start is the weakest part of our Shorts: 0.54 at seconds 10-15 vs 0.86 at the end.
- **What the worst ones say there** (our own captions): the two that lose people fastest at seconds 10-15 are explaining the place or the mechanics.
  - Rock Paper Scissors (2.9%/s, nearly twice the median): "It comes out of one cloud over our town square, and it's bigger than the church. At 11:59, one finger points at one house..."
  - Christmas (2.3%/s): "The giant tree in the square lights up by itself, and every house wakes up to brand new presents."
  - Rumor is on people by then (1.2%/s): "Last spring, somebody said Principal Grubb was a robot. By Friday, he beeped every time he sat down. Somebody said the gym roof leaked..."
- **Template for the first 15 s:**
  - **0-4 s:** the rule, one sentence ("In this town, ...").
  - **4-8 s:** [named or titled person] + [what they did] + [the visible, funny result].
  - **8-12 s:** a second person, worse or funnier.
  - **12-15 s:** the narrator's own problem with the rule ("Nobody has started a single rumor about me"). Name, age and town come after that, or never.
- **Measure:** people left at second 15 (goal ≥72% of the second-2 audience, now 66%), the score at second 10 (goal ≥0.65, now 0.54), and 48-h views of the next 6 Shorts. Win = median ≥2K or one ≥5K.
- **Honest odds: this repairs the weakest part we can measure, but it may not move views by itself.** Across the 15 Shorts, opening retention has **no link** to views (rank correlation -0.09 at second 15).
  Battery and 2nd Photo opened better than Rumor and stayed at 1.0-1.1K. If the opening improves and views don't, stop tuning scripts and test the look (see "Needs Harshit"). The bigger swing of the
  next days is the format E trial.
- **CHASE THE RUMOR stays for one last test** (next B Short, with the new opening). If it is under 1.5K at 48 h, the chase ends and B goes back to free premises.

## Queued next fix
- **Format E, TWO SIDES: trial starts 12-20 PM** (added to PLAYBOOK). It takes one A turn, at most 1 in any 8 Shorts, 2 Shorts before judging.
- After that: **one-thing worlds.** Try a two-word condition with no "never" clause and no conditions, in D or A.

## Needs Harshit (nobody else can do these)
- **The look is the biggest thing our Shorts share that we've never tested.** We chose original characters on purpose, so this isn't a suggestion to copy avatars. A fresh pair of eyes
  would help: watch Night World and one of ours back to back, on a phone, for 5 seconds each.
- **One manual upload.** Every rotation Short goes up through the API. Nothing shows that this matters, and YouTube doesn't say it does, but uploading one from the phone app is a free way to rule it out.
- Studio's "Stayed to watch" for Rumor, Battery and Secret Santa. Engaged views are close, but not the same.

## Keep doing (data-backed)
1. **Endings and loops:** at the last second our Shorts score 0.86 (median of 15), well above a typical YouTube video. Don't touch the second half.
2. **School + social stakes (B):** 68% and 70% average view, the two best of the rotation.
3. **First-person monster voice (C):** 64% and 66%, 100 s+, both times.

**What NOT to do yet (yt-audit):** don't add uploads, don't drop a format at n=3, don't shorten the Shorts (length isn't the gap), and don't spend time on tags or titles (our last 10 titles score 84-100).

## Our numbers vs the benchmark
- Rotation median 1,231 vs a top-20 median of ~7M. Likes per 1,000: 16.3 vs 16.6. **People who stay like us as much as they like the hits.** The gap is in who stays and how far YouTube spreads it.
- Subscribers **189** (183 on 12-16, 155 on 12-12; only +6 in 2 days). Channel views **67,626** (+4,878 in 2 days, ~2,440/day, down from ~3,250 while Rumor was climbing).
- **Who watches** (logged-in viewers): 20% are 13-17, 8% are 18-24, 57% are 25-44, and 59% are women. 70% of views come from the US. Some may be kids on a parent's account. Parent and family jokes are safe.
- **Compilation Vol. 1:** 300 views, 4:19 average view (18%), ~23 watch hours. Vol. 2 is due Saturday 12-19.
- **Facebook:** Page Post Insights: `insightsAvailable: false` again, and video views and reach were rejected as invalid metrics. No Facebook data here.

## Monetisation tracker
| | Now | YPP today | % | from 1 Feb 2027 | % |
|---|---|---|---|---|---|
| Subscribers | 189 | 1,000 | 18.9% | 1,000 | 18.9% |
| Shorts views, 90 days | ~68,400 public | 10,000,000 | 0.68% | 20,000,000 | 0.34% |
| *of which engaged (to 12-15)* | ~35,600 | 10,000,000 | 0.36% | 20,000,000 | 0.18% |
| Long-form watch hours, 12 mo | ~23 | 4,000 | 0.6% | 8,000 | 0.3% |
| *Early tier (fan funding only, no ads)* | 189 / 68.4K / 23 h | 500 subs + 3M views or 3,000 h | 38% / 2.3% / 0.8% | unchanged | |
- Only *qualified* views count. The engaged row is probably closer to the truth than the public one.
- **Pace:** ~2,440 views/day ≈ 220K per 90 days = **2.2%** of today's bar, 1.1% of the 2027 bar. At ~5.7 subs/day (since 12-12): 500 in mid-February, 1,000 in early May 2027.
- **Straight talk:** at this pace the views bar is never reached, before or after February. 10M in 90 days needs ~55,600 views per Short; we average ~1,450. The only way there is breakouts, so each
  Short should test something. After 1 February the bar doubles.
- Facebook: no realistic route yet. Content Monetization was invite-only when last reported (April 2026). https://buffer.com/resources/how-to-make-money-on-facebook/

## Search phrases and hashtags (yt-seo)
- **What people typed to find us since 12-10:** `roblox crush story` (13), `in this town` (6), `roblox school roleplay` (5). Small numbers, but B is the format people search for.
- Phrases to aim at: `roblox crush story`, `in this town`, `in this town roblox story`, `roblox story`, `roblox school story`, `roblox horror story`, `roblox christmas story`, `scary stories`, `in this world`.
- **Description line 1 = the first spoken line, word for word;** line 2 = hashtags: `#roblox #robloxstory #inthistown #robloxanimation #storytime #shorts` (+ `#funny` on funny-first Shorts).
  The title ends " #roblox #shorts". 8-10 tags are plenty: most of this week's outliers use none.
- **Query test:** the title or line 1 must hold "in this town" plus the subject noun. The feed brings ~93% of our views, so this is hygiene, not the lever.

## Do-not-reuse premises (benchmark; never use these or close variants)
Everything on the 12-06 and 12-12 lists still applies, plus the 12-14 window's:
- **Name rules:** your name picks your girlfriend; love only the same first letter; names sharing a letter can't date;
  your name is your lives. **Any name- or initial-based rule.** Boys get weekdays, girls the weekend.
- **Traits that sort you:** bike speed by its color; report card = height; job written on your hand; speed = mood; born a
  chess piece; sticky or slippery; paint color gives power; whatever you pretend you become; the water slide decides your
  life; finders keepers is law; send one person to the moon; talk through your pillow; born with cursed energy / power
  level / limiter / hunter rank / breathing style / a fruit / a cursed technique; everyone has a hole.
- **Everybody-but-me:** zombie but me; NPC but me; everybody says Petryk except me; everybody husses except me; everybody
  goes partying except me.
- **Town fixtures and conditions:** one hit on the No Pain Feeler Guy; the ground sings on Fridays; you see monsters only
  while something hurts; the last one awake counts everybody; the rabbit and winter; pants drop when you lie (barber
  suspenders); the bully's tax; loudest speaker / cleanest shoes run the block; the toilet knows whose house it is; the
  whole town drinks sea water for a golden palace; houses swap places at night; the diamond mountain opens 60 s a year; a
  whale in the town pool; parents hunt us once a year; carry your worst enemy; forget everything at 12; pick a door at
  12; nobody ever gets hurt; the monster is scared of us; a hat that grants three wishes; four seasons on one street; a dam
  holding back night; nothing sinks in our sea; another universe docks every Friday; the Santa hat stays only on the real
  Santa; a town inside a town (loop meme).
- **Thing-title stories** (plots unknown, so avoid the title ideas themselves): Bucket Boy, Water Boy, The Gray Side, The
  Bravest Man, See Saw World, Cloud World, Speed World, Gravity Mood; Everything's Fine (door), There Was No Shore, Look At
  Me, Glow Moss, The Deep Lanterns, Every Flake Is A Town, Too Small To See; PenguRuckus' Wrong Sport, Midnight Match,
  Third Side, Controller F1, Nice Score, The Giant Who Sees, The Locked Gate, Low Battery.
- **Added 12-16 (12-09 to 12-16 window):** a giant who names something he sees and takes it (PenguRuckus, 12-09; **our 12-14
  PM "Moon-Sized EYE Plays I Spy" came out 5 days later and is close to it, so no sequel to that one**); a crush whose shadow
  likes you, telling your pet about your crush, a shrinking string between two people, being the trophy (BobitoENG);
  **name LENGTH** rules, words per life, pet by name (TeamDeam); birth month decides your egg, a dud dragon egg (Spok);
  SCP anything; a Christmas niceness score over your head, a signed cap, catching fire after three shots (PenguRuckus);
  pencils vs erasers, hot side vs cold side, rain melts candy, one touch removes color (GreenShirt); never dance / never
  stop dancing (Storybyblues); everyone swears except me (DarkX Halls); parents divorce and you split in two (Lore Pocket);
  fairy-tale retellings, a potter, flavors (Gneef); a doll of everyone on a shelf, a hurt Healer (Kip); a battery above
  everyone's head (HK KATIL); richer = heavier; trading faces; hair that grows with secrets; N words a day; a black halo.
- **Added 12-18 (12-11 to 12-18 window):** a pit that always keeps one, a storm, the sun, a star, the sky, a night world, a hatching-egg
  world, a savanna, a zombie apocalypse, a corruption; taking a piece of the monster at 12, tucking the monster in, burying your own
  coffin, picking who comes back from the dead, a giant that grows when you lie, never counting stairs (Fizzi); kids raised by a forest
  or adopted by creatures, a kingdom at 10 (BloxBurgFilms); shadow vs light, blue crowns, a closet door (Loremaxing); land boys vs water
  girls, sharing a dream, hands that swap letters, one person with a name (CheeseBollz); lost things walking back, shrinking when you
  lie, a backwards Wednesday, living on a chess board (Talezyy); Santa gets stuck, dancing off-beat (Storybyblues); same name = shared
  pain, short names get the day (TeamDeam); being her dog / her Christmas tree / the tree in her play (BobitoENG); the moon kid;
  houses that fly up from daily water; long necks; a house that picks its people; heaven next door to hell; a giant frozen wave.

## Premise shortlist (16, ranked by evidence, not by hookscore; all original; all open "In this town,")
Hook = verdict (ADDRESS/STAKES); gate ≥46/≥48. Title = title.py score. ★ = rides a date. ® = Rumor engine. **"By second 5" = the person the new opening needs.** Names are the daily
task's choice, with no more than 1 stale beat each. Check the week's 1M+ hits for a clash before building.
1. **[B] Yearbook ®.** "In this town, you become whatever the yearbook votes you, and you never get a second vote." (46; 100/48). Title "1 Yearbook Vote Made Me "Most Likely to VANISH" by Friday..."
   (100). Cover WHO DID THIS? By second 5: last year's Most Likely to Sleep In, still asleep in the hallway, people step over him. Narrator: a boy, 17, nobody knows well. At stake: the senior class.
   Twist: only one ballot had his name, and it was his own. Ending: someone starts a new ballot. Set: gym, photo wall. **The last Rumor test.**
2. **[E] Cats or Dogs.** "In this town, you're a cat person or a dog person, and by midnight you never get to stop." (49; 96/74). Title "Cats vs Dogs: You Pick 1, and at Midnight You BECOME It..." (100).
   Cover I SAID BOTH. By second 5: the mayor said dogs; he's chasing the mail truck. Narrator: a girl, 15, who answered "both". At stake: her best friend on the other side. Twist: the town was animals first, and
   being a person was the third option nobody picks. Ending: a new kid asks "what's a goldfish person?" Set: a street painted down the middle. Pin: "Cats or dogs? Choose carefully."
3. **[D] Laugh Wi-Fi.** "In this town, your laugh is the wifi password, and if you stop laughing, you lose everyone you know." (49; 100/74). Title "Your LAUGH Is the Wi-Fi Password... 400 People Are Offline" (100).
   Cover SAY HAHA. By second 5: the dentist fake-laughs at his fridge for an hour to load one video. Narrator: the ugliest laugh in town (a goose honk). Dark cost: a comedian nobody has seen without the smile. Ending:
   the narrator takes the microphone.
4. **[A] Tug-of-War With the Sea.** "In this town, you play tug-of-war with a giant in the sea, and if you lose, your street sinks." (46; 100/48). Title "A Sea GIANT Plays Tug-of-War With 400 of Us... Don't Let GO" (100).
   Cover PULL HARDER. By second 5: Coach let go to scratch his nose; he lives underwater now and still coaches. Narrator: the smallest kid, last on the rope. Rounds = streets lost. Twist: it isn't pulling us in, it's climbing
   out of something worse. Ending: the rope goes slack from the other side. **Suggested for tonight (12-18 PM); skip it if it ran.**
5. **[C] Left Side.** "In this town, if you sleep on your left side, I'm under your bed, and you never, ever look down." (47; 100/48). Title "I Live Under Your Bed, but Only If You Sleep on the LEFT..." (84). Cover ROLL OVER.
   By second 5: the gym teacher, who taped himself to the wall to stay on his right. Narrator: the thing left-sleepers are warned about. At stake: a new kid. Twist: right-side sleepers get the other one, and I keep it off her.
   Ending: she rolls over. Pin: "Left or right?"
6. **[A] Snow Giant Freeze Tag ★.** "In this town, a snow giant plays freeze tag with you on the longest night, and if you move, you lose." (45; 86/48). Title "The Snow GIANT Plays Freeze Tag Until 7 AM... Don't Move" (100).
   Cover IT SEES YOU. By second 5: the mailman sneezed last year; he's the snowman by the bank. Narrator: the kid with hiccups. At stake: everyone outdoors. Twist: it freezes us so something else walks past. Ending: dawn, and one
   snowman hiccups. **Post 12-21.**
7. **[B] Handwriting ®.** "In this town, your handwriting turns into your crush's name, and you never know which word will give you away." (52; 100/48). Title "My Handwriting Spells My CRUSH'S Name... on a 3-Hour Exam" (100).
   Cover DON'T WRITE. By second 5: the math teacher wrote the lunch lady's name across the whole board. Narrator: a girl, 15, who types everything. Twist: a blank page, from the one person scared to hand it in. Ending: her own
   name in writing nobody can place. If the Rumor chase ends, it still works as a plain B.
8. **[E] Yesterday Street ★.** "In this town, one side of your street lives in yesterday, and if you cross over, you never catch up." (45; 86/48, near the gate; reword it if you can). Title "1 Side of Our Street Is Stuck in YESTERDAY... Don't
   Cross" (100). Cover HE'S STILL THERE. By second 5: Mr. Dill crossed for a sandwich and has been eating the same lunch ever since. Narrator: a boy, 13, on the today side. At stake: his best friend over there, who will break
   his leg at 4 P.M. Twist: there's a third pavement, and it lives in tomorrow, and it's empty. **Post 12-30 or 12-31** (one side stays in the old year).
9. **[C] Christmas Lists ★.** "In this town, if your Christmas list is longer than one line, I eat it, and you never get anything." (47; 96/48). Title "I Eat Christmas Lists Longer Than 1 Line... You Wrote 1 Word" (98). Cover ONE WISH. By
   second 5: a boy whose forty-page list is sticking out of my mouth. Narrator: the thing in the chimney. At stake: a kid whose one word is a name. Twist: that name is mine. Ending: I go down her chimney as myself.
   **Post 12-22 to 12-24.**
10. **[B] New Year's You ★®.** "In this town, your friends pick your New Year's resolution, and at midnight you become it and never go back." (48; 100/48). Title "Your Friends Pick Who You BECOME at 12:00... Happy New Year" (100).
   Cover THEY CHOSE THIS. By second 5: a boy whose friends wrote "be taller"; he ducks under the traffic light. Narrator: a girl, 16. Twist: they all wrote "stay exactly the same", and now she can't change. Ending: next year's
   party. **Post 12-29 to 12-31.**
11. **[E] Half the Town Lies.** "In this town, half of you can only lie, and you never know which half your mom is." (52; 100/48). Title "50% of This Town Can Only LIE... Which Half Is Mom?" (100). Cover ASK HER TWICE. By second 5: the
   weatherman says sunny, soaked to the bone. Narrator: a boy, 14, who has never told anyone which half he is. Twist: the narrator is a liar, so replay the first line. Ending: "Everything I told you is true." (It loops
   by itself.)
12. **[A] Families of 4.** "In this town, a giant bowls at your house every Saturday, and if your family isn't exactly three, you lose your roof." (47; 100/48). Title "A GIANT Bowls at Our Town... Families of 4 Get HIT" (100). Cover COUNT
   YOUR FAMILY. By second 5: the Pratts adopted a third cousin by 9 A.M. Narrator: a boy, 12. Rounds = frames on a cloud scoreboard. Clever win: a split it can't hit. Ending: it picks up darts.
13. **[D] The Hated Kid.** "In this town, everyone loves you, and you never ask about the one kid they hate instead." (46; 96/48). Title "Everyone in This Town LOVES You... 1 Kid Pays for It" (100). Cover DON'T ASK HIM. By second 5: a
   burglar gets a birthday cake from the house he robbed. Narrator: the most-loved girl in town. Clues: an empty chair at every party. Twist: they take turns. Ending: she sits down next to him.
14. **[D] Winter Babies ★.** "In this town, it's never cold, but if you were born in winter, you're the one who pays for the heat." (48; 66/48). Title "Born in WINTER? You Pay for the Heat of 400 People..." (100). Cover I'M COLD. By
   second 5: the lifeguard, in three coats, under a palm tree. Narrator: a girl with a December birthday. Clues: scarves in July. Ending: she gives her scarf to a newborn. Any time in January; not next to #6.
15. **[A] Would You Rather.** "In this town, a giant asks you one would-you-rather every Sunday, and if you pick the smaller side, you lose your house." (47; 100/48). Title "A GIANT Asks Us 1 Would You Rather... Smaller Side LOSES" (100).
   Cover PICK ONE. By second 5: Grandpa Ott chose "fight one hundred ducks"; his porch is all that's left. Narrator: the boy who always picks the weird answer. Clever win: an exact 50/50. Ending: it asks the viewer. Pin it.
16. **[C] Odd Numbers.** "In this town, if your house number is odd, I knock at 3 A.M., and you never open the door." (52; 96/62). Title "I Knock on ODD House Numbers at 3 A.M.... Check Yours" (100). Cover DON'T OPEN. By second 5: the man
   at number 7, who painted it into an 8 and then a snowman. Narrator: the knocker. At stake: a new family at number 9. Twist: the knock is a warning about the even side. Ending: they repaint the number.
*Dropped:* The Rumor Itself (under the hook gate, and the Rumor chase is ending). *Used:* Secret Santa, Bad News.

## Next 2-3 days plan (yt-plan; a strong suggestion, not a rule)
Assumes tonight's 12-18 PM slot is A (#4), the next in rotation. If it was something else, swap #4 into 12-20 PM and move the E trial to the next A turn.
| slot | format | premise | the one sentence it promises |
|---|---|---|---|
| 12-19 AM | B ® | #1 Yearbook (last Rumor test) | you become whatever they voted you |
| 12-19 PM | D | #3 Laugh Wi-Fi | the best-connected town on Earth runs on your laugh |
| 12-20 AM | C | #5 Left Side | which side you sleep on decides what's under your bed |
| 12-20 PM | **E (trial 1)** | #2 Cats or Dogs | pick a side, and by midnight you are it |
| 12-21 AM | A | #6 Snow Giant Freeze Tag ★ | on the longest night, whoever moves loses |
| 12-21 PM | B | #7 Handwriting | your pen tells everyone who you like |
**All six use A PERSON BY SECOND 5.** Anchor = 12-19 AM. Cheap one = compilation Vol. 2 (Sat 12-19). Hold #9 for 12-22 to 12-24, #10 for 12-29 to 12-31, #8 for 12-30/31. If a day goes wrong, drop the PM slot.

## Avoid
- **Scenery, place names, timetables or mechanics before second 15** (this run's fix).
- Copying a late trend or someone else's engine: name and initial rules, "everyone but me", the dancing monster, SCP, fairy-tale retellings.
- Another moon, sky-eye or "measured from above" story: used 12-14 PM, 12-16 PM and 12-18 AM.
- "The thing in the sky/above was bigger all along" scale twists: used 12-16 PM and 12-18 AM. Give them a rest.
- Memory loss, a parent who lied, the retired engine (N claps/blinks/photos, bans on everyday actions).
- **Template repetition** (YouTube's inauthentic-content policy): the new opening is a rhythm, not a script. Change the person, the joke and the sentence shape every time.
- Stacking rules: one rule a 10-year-old can repeat. No "Part 2" title under 25K views.
- Don't imply our Shorts are a real Roblox game. Never buy views/subs, do sub-for-sub or reupload anyone's content.
