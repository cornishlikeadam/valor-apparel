# Valor site

**Open it:** double-click `index.html`. **Show it to someone:** press the Demo tag at the top. It lists all 19 features and has "Reset the demo". **Change it:** select the shirt in the footer, unlock Anthony’s dashboard, choose Inventory & films, make changes, press "Save content file", and put the downloaded `content.js` in this folder in place of the old one.

- `content.js`: every product, price, size, film and pad place. The only file most changes need.
- `rooms.js`, `rooms.css`: the show, the ghost gallery, checkout, tracking, desk, reviews, The Pride, tag, gift, film desk, teams and tour. Each is one numbered section, so a feature can be cut by deleting its section and its link.
- `demo.js`: the sample people, orders and traffic. `fluid.js`: how everything moves. `show/`: the 3D models and the ghost gallery hall.
- `film/`: the moving clips. A film is one `.mp4` and one `.webp` still with the same name.
- `img/`: his product photos and the redrawn logo. `fonts/`: Barlow.

**Swap a sample for a real film:** save it as a silent `.mp4` under about 2 MB with a matching `.webp` still in `film/`, change that film's `file` and `title` in `content.js`, and remove `sample: true`.

**How orders work today:** everything marked Demo lives in the browser it is opened in. No money moves, no text goes out by itself, and nobody else sees the orders. "Text this order" is the one real path: it opens a text to the published business number, and the visitor has to press send.

**What it needs to be real:** a small server for orders and pictures, a texting service, his own Cash App and Venmo tags, and later a card processor. The screens stay the same.

**Before it goes public:** get his yes on the prices, the preorder dates, the photos and the media section. Then set `demo: false` (this removes every sample person, review, order, number, the show and the demo checkout) and `preview: false`. `owner.html` only changes the browser it is opened in, but leave it off the public upload anyway.

## Studio preview

- Environments opens the console-style launcher at `#worlds`. Use the left and right keys or tap a tile.
- Show → Backstage opens `#backstage`. Drag to turn, use WASD or the thumb control to walk, and select a model or use the arrows to move between fittings. Original fit shows the archive photograph. The 15 concepts use the existing runway silhouettes. They are separate from sale inventory.
- The source is the local Valor design pack, zipB_design80, 01-fits-40. The image number matches the original CSV. The JPEGs in `img/archive/` are mirrored as data URLs in `show/prints.js` so WebGL can draw them directly from disk. Update both copies when replacing artwork.
- The owner preview at `#studio` uses a browser-only password check. The session flag can be bypassed. Keep it private and use server authentication and shared storage before using this with customer data. Shop & cart changes the current browser’s bag and catalog draft. Inventory & films exports that draft. Orders and traffic are simulated.
- The map is built in `studio.js` from catalog, pad, archive and route data. Drag a point to pull linked points, drag the canvas to pan or use the picker to find a record. See `.agents/skills/valor-site-map/SKILL.md` for extension guidance.
