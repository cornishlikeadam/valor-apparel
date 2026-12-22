# Build plan: the full demo (started 22 December 2026)

## What KJ asked for
- A high-powered working **prototype** to show his uncle in person on a laptop around 25-26 December, plus a **screen recording** that works as a tutorial, plus a **private link**.
- Preorder shows open for the demo (the real one is closed).
- Prices up 60%. No original prices are posted on the store. Hoodie 80 / 88 big sizes, beanie 32, winter set 104 / 112, V-Tech 136, two hoodies 8 off.
- Reviews and live activity that feel like a great day: about 50 engagements a day, about 100,000 visits a month.
- Checkout feels like a normal card checkout. At the pay step it shows Cash App or Venmo tag `$1111` and a code to scan, then asks for a picture of the payment. Card slots in later without changing the steps. Text ordering also works.
- Show the whole loop: order in, owner gets the notification, item ships, customer gets updates.
- Up to 19 features, common and uncommon, **depth over quantity**. Add everything now, remove later.
- 3D fashion show: models really walk in the outfits, an audience, a clap button, and a camera that takes a natural-looking picture from where you are sitting.
- **Interfaces that feel like an extension of the user: Apple's fluid-interface principles on the web.**
- He likes it simple, so the home page stays calm and each big feature gets its own room.

## Fluid rules (fluid.js, used by every room)
1. Respond on pointer-down, never on release only.
2. Drags track the finger 1:1 from where it was grabbed.
3. Springs, not fixed-time easing. Always interruptible: a new grab starts from the live position and speed.
4. Release hands its velocity to the spring; the landing spot is projected from momentum.
5. Soft edges: rubber-band past a limit, never a hard stop.
6. Things leave the way they came. Sheets grow from what opened them.
7. Mostly critically damped; a little bounce only after a flick.
8. Reduced motion: cross-fades, same function.

## Rooms (one page, plain #hash, so it runs from a double-click and from a private link)
Home (pad, clothes, story) / #show / #gallery / #checkout / #track / #hq / #media / #pride / #reviews / #team / #tour

## Features
1 3D runway show, 2 seat picker + clap + camera, 3 build a look and send it down the runway, 4 checkout with card / Cash App / Venmo / text, 5 payment picture check, 6 live order tracking with phone texts, 7 owner HQ with live orders and traffic, 8 both-sides view (customer phone beside owner), 9 reviews with fit notes and photos, 10 live activity, 11 fit finder, 12 The Pride member card and points, 13 vote the next drop, 14 gift with a note, 15 scan-the-tag proof page, 16 film booking calendar and quote, 17 Cut Room (leave notes on a moment in a film), 18 team orders with your name on it, 19 The Ghost Gallery: a curved-hall walk-in where the clothes hang with no one in them — tap a piece to open it and add it to your bag. Plus #tour for presenting.

## Honesty rules
- One switch, `demo: true`, in content.js turns on all sample people, reviews, orders and traffic. A small "Demo" tag stays visible while it is on. Off means none of it shows. Sample reviews must never go live.
- `$1111` / `@1111` are not valid tags, so nobody can be paid by accident. The code holds plain text, not a pay link. Card fields hold a locked test card and take no real numbers.
- No sample goes to his real phone. Demo texts show on the page only.
- 3D people come from the free MakeHuman library, not real people. CC-BY clothing authors are credited in RESEARCH.md.

## 3D pipeline
Blender 5.3 at /Applications/Blender.app, headless, with BLENDER_USER_RESOURCES pointed at scratch so KJ's setup is untouched. MPFB add-on + MakeHuman packs (system CC0, shirts02 CC-BY `elvs_hooded_sweat_jacket1`, pants, hats03 `elvs_slouchy_beanie1`/`mindfront_knitted_hat_01`, shoes02 sneakers) + walk clip from three.js `Xbot.glb`. Export GLB, embed as base64 in a plain script because file:// blocks fetch and modules. three 0.180 is in ~/.t3/scratch/victory-village-suite/node_modules, esbuild in the same .bin; bundle three once as a classic global script.
Downloads: /private/tmp/claude-501/-Users-kjcornish--t3-projects-twenty20seven/43282361-d3d9-4833-b7a2-d8151b752e9d/scratchpad/v2/dl (get.py in ../tools).

## Private link limits (claude.ai artifact)
Downloads, print, camera and share are blocked in its frame; file inputs and localStorage work; one index.html; media must be mp4/webp/png/jpg. KJ shares it from the page himself.

## Progress log
- DONE fluid.js (springs, flip, carry, sheet, seg, drag; solver tested), pad + bag moved onto it, prices up 60%, `demo: true` in content.js. test2.js in the session scratch `valor/` folder: 46 pass, 1 fail ("undo", owner desk; not yet looked into).
- DONE 3D people: isolated Blender + MPFB works. `scratch/v2/tools/person.py` has mk() (body, mixamo rig, skin, hair, clothes), lights(), shot(). Render proof `scratch/v2/t1.png`. Run with `VV=<v2> BLENDER_USER_RESOURCES=<v2>/bl Blender -b --python x.py`.
- `tools/rz.py` pulls single files from the remote asset zips (whole zips are 100 KB/s; do not download them whole).
- V-Tech = `elvs_hooded_sweat_jacket1` (CC-BY, Elvaerwyn) + `toigo_wool_pants` (CC0). Shoes `punkduck_comfortable_sneakers` (CC-BY). Beanie `mindfront_knitted_hat_01` (CC-BY). Built Different pullover = own shell from the body, cloth-simulated, planar UV atlas (left half front, right half back) painted at runtime from a canvas (color + crest + BUILT DIFFERENT.); hood taken from the jacket.
- NEXT: walk retarget from dl/xbot.glb, pullover, export GLBs, then show room, then the other rooms.
- Walk + idle retarget works (game_engine rig, needs detailed_helpers=True). `tools/pull.py` builds the cloth-simulated pullover (ribs, pocket, hood, cords, front/back atlas UV). `tools/t5.py` renders proofs p.png.
- DONE cast of four (dre, nia, cole, mina): `tools/cast.py` -> `show/<name>.js` (base64 GLB on window.ValorCast; nodes body eyes brow lash hair shoes pants jacket beanie pullover; clips walk, idle). `show/three.js` = global THREE + GLTFLoader, cloneSkinned, RoomEnvironment. Crest/back/beanie art masks in `show/*.png`, cut from his own photos.
- Site CSS/JS backups from before this round are in scratch `v2/tools/`.
- NEXT: show/show.js (`ValorShow.mount`), then store.js + rooms (checkout, track, hq, reviews, pride, media booking, cut room, team, tour), then recording + private link.
- DONE show/show.js: the 3D show works at 60 fps (4 models, crowd of ~120 made from the cast as sprites, seats front/pit/balcony/stage, clap, music, portrait photos). Test page `_t.html` in the site folder: DELETE before finishing. Driver: scratch v2/shoot.js.
- DONE demo.js (store: Demo.place/advance/reviews/feed/traffic), qr.js, rooms.css, img/vote-*.webp, hoodie-navy-plain.webp. NEXT rooms.js + index.html wiring (nav, show band, talk band, doors, #rooms container), img/show.webp still for home band.
- DONE 22 Dec: rooms.js, home bands, show.webp, all 18 features. 65 room checks and 47 store checks pass; Chrome, Safari's engine, touch, reduced motion and double-click all work. NEXT recording (Valor-Demo-Tour.mp4 next to this folder's files), private link.
- DONE 22 Dec (continued): 200%-text zoom pass. The show's control deck wraps instead of overlapping, order steps wrap to a second row, the film calendar columns shrink, segmented controls scroll instead of clipping, the show foot column is capped so nothing runs off a phone at 200%, the desk's action button can't outgrow its row, and a stale "new order" toast is dismissed when entering checkout/track/desk. Audit (axe + overflow/overlap/clip at desk, tablet, phone, zoom, zoom-phone): what remains is checker artifacts — white text on the navy fluid-seg thumb reads as low contrast to axe, the desk feed is a scroll region, the Pride shine sweep is clipped by design, the desk swipe-nudge is transient, and zoom CLS comes from the audit injecting font-size after load. Rooms 77/77, store 47/47 (its back-view check now reads the wipe's second picture). Impeccable detect on the changed files: clean.
- DONE 22 Dec: The Ghost Gallery (#gallery), built with the walk-in skill (MotionSites-AI/walk-in-skill, MIT; installed at ~/.config/opencode/skills/walk-in). Picked its Ghost Gallery reference: a real 3D curved hall walked by scroll/drag, tap a piece to glide in, tap again to open it (the house buy form), add to bag. Valor's version: navy ring hall, sand halo light over each piece, wall labels, and the six real looks as ghost garments — the show's dressed models with body/head/shoes hidden, so the clothes hold their shape with no one in them. End beat borrowed from Gym Flythrough: "See the whole hall" rises to an overhead view of the ring, then Check out. Walk plan: entrance bend (Hoodie Navy ahead right) → alternate outer/inner pieces → overhead finale → checkout. New show/gallery.js (ValorGallery.mount); show.js now exports dress(). Audit clean at desk/tab/phone/zoom/zphone for the new room; rooms 82/82 (5 new gallery checks), store 47/47; impeccable detect: only 5 pre-existing index.html padding warnings, none in the new files. Tour is now 19 stops.
- NEXT (unchanged, waiting on KJ): his go-ahead to publish the private link and show Anthony (~25-26 Dec). Nothing here is published; the Valor-Site folder has no remote.
