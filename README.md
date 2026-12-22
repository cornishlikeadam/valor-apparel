# Valor site

**Open it:** double-click `index.html`. **Show it to someone:** press the Demo tag at the top. It lists all 19 features and has "Reset the demo". **Change it:** open `owner.html`, make changes, press "Save content file", and put the downloaded `content.js` in this folder in place of the old one.

- `content.js`: every product, price, size, film and pad place. The only file most changes need.
- `rooms.js`, `rooms.css`: the show, the ghost gallery, checkout, tracking, desk, reviews, The Pride, tag, gift, film desk, teams and tour. Each is one numbered section, so a feature can be cut by deleting its section and its link.
- `demo.js`: the sample people, orders and traffic. `fluid.js`: how everything moves. `show/`: the 3D models and the ghost gallery hall.
- `film/`: the moving clips. A film is one `.mp4` and one `.webp` still with the same name.
- `img/`: his product photos and the redrawn logo. `fonts/`: Barlow.

**Swap a sample for a real film:** save it as a silent `.mp4` under about 2 MB with a matching `.webp` still in `film/`, change that film's `file` and `title` in `content.js`, and remove `sample: true`.

**How orders work today:** everything marked Demo lives in the browser it is opened in. No money moves, no text goes out by itself, and nobody else sees the orders. "Text this order" is the one real path: it opens a text to the published business number, and the visitor has to press send.

**What it needs to be real:** a small server for orders and pictures, a texting service, his own Cash App and Venmo tags, and later a card processor. The screens stay the same.

**Before it goes public:** get his yes on the prices, the preorder dates, the photos and the media section. Then set `demo: false` (this removes every sample person, review, order, number, the show and the demo checkout) and `preview: false`. `owner.html` only changes the browser it is opened in, but leave it off the public upload anyway.
