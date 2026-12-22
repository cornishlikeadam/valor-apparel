/* Everything the site says and sells lives here.
   Edit it by hand, or open owner.html, change it there and press "Save content file". */
window.VALOR = {
  phone: "314.669.4811",
  textTo: "+13146694811",
  instagram: "https://www.instagram.com/valor_services/",
  store: "https://thevalorapparel.com/",
  notice: "",                 // one line above the header, e.g. "Preorders close Sunday." Empty = hidden.
  demo: true,                 // true = sample people, reviews, orders and traffic. Turn OFF before going live.
  dropOpen: true,             // false = the Built Different pieces show "Text me when it opens"
  preview: true,              // false = removes the "preview" line in the footer
  twoHoodies: { code: "BUILT2", off: 8 },

  products: [
    { id: "hoodie", name: "Built Different Hoodie", short: "Hoodie", drop: true, price: 80, big: 88,
      sizes: ["S","M","L","XL","2X","3X"], soldOut: [],
      about: "Premium fleece pullover. The Valor crest sits on the left chest and BUILT DIFFERENT. runs across the back. Unisex fit, front pocket.",
      link: "ols/products/built-different-premium-hoodie-preorder",
      colors: [
        { id: "navy", name: "Navy", hex: "#141d33", film: "navy-turn", photos: ["hoodie-navy-front","hoodie-navy-back"] },
        { id: "sand", name: "Sandshell", hex: "#ecd3b4", film: "sand-turn", photos: ["hoodie-sand-front","hoodie-sand-back"] } ] },
    { id: "beanie", name: "Signature Beanie", short: "Beanie", drop: true, price: 32, sizes: [], soldOut: [],
      about: "Classic cuffed knit in navy with cream lettering. One size fits most.",
      link: "ols/products/built-different-signature-beanie",
      colors: [ { id: "navy", name: "Navy", hex: "#141d33", film: "beanie", photos: ["beanie"] } ] },
    { id: "set", name: "Winter Set", drop: true, price: 104, big: 112,
      sizes: ["S","M","L","XL","2X","3X"], soldOut: [],
      about: "One hoodie in your color and one navy beanie, for $8 less than buying them apart.",
      link: "ols/products/built-different-winter-bundle",
      colors: [
        { id: "navy", name: "Navy", hex: "#141d33", photos: ["set-navy"] },
        { id: "sand", name: "Sandshell", hex: "#ecd3b4", photos: ["set-sand"] } ] },
    { id: "vtech", name: "V-Tech Essentials", short: "V-Tech set", drop: false, price: 136,
      sizes: ["S","M","L","XL","2X","3X"], soldOut: [],
      about: "Matching hoodie and joggers in light tech fleece. Four-way stretch, two-way zipper, adjustable hood, front pockets.",
      link: "ols/products/v-tech-essentials-",
      colors: [
        { id: "black", name: "Black", hex: "#2a2a2c", film: "winter-black", photos: ["vtech-black-1","vtech-black-2"] },
        { id: "gray", name: "Gray", hex: "#c9cbcd", film: "winter-gray", photos: ["vtech-gray-1","vtech-gray-2"] } ] },

    /* concept: true = new designs made for the demo. They are not on the real store yet and hide themselves when demo is false.
       words = the buyer can type their own. pick / sizeWord rename "Color" and "Size". guide: false hides "Find my size". */
    { id: "socks", name: "Renaissance Painting Crew Socks", short: "Socks", drop: true, concept: true, price: 18,
      sizes: ["S/M","L/XL"], soldOut: [], pick: "Design", guide: false, words: { label: "Your words on the cuff", max: 10 },
      about: "Wear a painting, the lion, stained glass or a gold cross. Put a name or a number on the cuff.",
      colors: [
        { id: "chapel", name: "The Painting", hex: "#c9b793", photos: ["../library/fits/34-painting-socks-sneakers","../library/film/socks-in-the-chapel"] },
        { id: "lion", name: "Built Different", hex: "#16233f", photos: ["../library/fits/23-lion-square-tee"] },
        { id: "window", name: "Stained Glass", hex: "#0c4a30", photos: ["../library/fits/10-stained-glass-hoodie"] },
        { id: "cross", name: "Gold Cross", hex: "#e9e0cc", photos: ["../library/fits/14-cross-denim-jacket"] } ] },
    { id: "case", name: "Stone Arch Phone Case", short: "Phone case", drop: true, concept: true, price: 44,
      sizes: ["iPhone 18 Pro","iPhone 18 Pro Max","iPhone 17","iPhone 17 Pro","iPhone 17 Pro Max","Galaxy S26","Galaxy S26 Ultra","Another phone"], soldOut: [],
      pick: "Design", sizeWord: "Phone", guide: false, words: { label: "Your words on the case", max: 10 },
      about: "A carved stone arch, marble, the lion or stained glass on the back of your phone. Add a name or a number.",
      colors: [
        { id: "arch", name: "Stone Arch", hex: "#b9a383", photos: ["../library/fits/32-arch-phone-case-fit","../library/film/the-arch-phone"] },
        { id: "lion", name: "Built Different", hex: "#16233f", photos: ["../library/fits/38-lion-bag-varsity"] },
        { id: "window", name: "Stained Glass", hex: "#0c4a30", photos: ["../library/fits/39-stained-glass-shirt-case"] },
        { id: "cherub", name: "Marble Cherub", hex: "#e4dfd4", photos: ["../library/fits/33-cherub-relief-backpack"] } ] },
    { id: "joggers", name: "Valor Joggers", short: "Joggers", drop: true, concept: true, price: 64,
      sizes: ["S","M","L","XL","2X","3X"], soldOut: [],
      about: "Joggers made to go under the hoodie. Three straight colors and one wide leg.",
      colors: [
        { id: "sand", name: "Sandshell", hex: "#ecd3b4", photos: ["set-sand"] },
        { id: "black", name: "Black", hex: "#1c1d21", photos: ["vtech-black-1"] },
        { id: "navy", name: "Navy", hex: "#141d33", photos: ["set-navy"] },
        { id: "wine", name: "Burgundy wide leg", hex: "#4b1626", photos: ["../library/fits/03-throne-tracksuit"] } ] },
    { id: "window", name: "Stained Glass Pants", short: "Glass pants", drop: true, concept: true, price: 98, tall: true, ground: "#a89a86",
      sizes: ["S","M","L","XL","2X","3X"], soldOut: [],
      about: "Wide green pants with stained glass down each leg and VALOR at the hem.",
      colors: [ { id: "green", name: "Green", hex: "#0c4a30", photos: ["../library/fits/18-church-window-pants","../library/fits/10-stained-glass-hoodie"] } ] },
    { id: "tracks", name: "Valor Tracksuit", short: "Tracksuit", drop: true, concept: true, price: 136,
      sizes: ["S","M","L","XL","2X","3X"], soldOut: [],
      about: "Zip top and matching pants, one stripe from the shoulder to the shoe.",
      colors: [
        { id: "moss", name: "Moss and gold", hex: "#0f4a31", photos: ["../library/fits/24-moss-tracksuit"] },
        { id: "navy", name: "Navy and maize", hex: "#10203f", photos: ["../library/fits/03-throne-tracksuit"] },
        { id: "wine", name: "Burgundy and sand", hex: "#4b1626", photos: ["../library/fits/12-dove-varsity"] } ] },
    { id: "puffer", name: "Lion Puffer", short: "Puffer", drop: true, concept: true, price: 248,
      sizes: ["S","M","L","XL","2X","3X"], soldOut: [],
      about: "A quilted puffer with a big collar and the lion on the chest.",
      colors: [
        { id: "cream", name: "Cream", hex: "#ede2cc", photos: ["../library/fits/02-marble-lion-puffer"] },
        { id: "black", name: "Black", hex: "#1a1b20", photos: ["../library/film/the-puffer-breathes"] } ] }
  ],

  /* sample: true puts an "AI sample" tag on the film. Replace these with real work first. */
  films: [
    { id: "lion",   file: "lion",   title: "The mark", shape: "square", ground: "#122443", note: "The Valor lion, drawn one stroke at a time." },
    { id: "runway", file: "runway", title: "Runway",   shape: "tall", sample: true, note: "A fashion show opener." },
    { id: "field",  file: "field",  title: "Practice field", shape: "tall", sample: true, note: "A hand-drawn style cartoon of a night practice." },
    { id: "bell",   file: "bell",   title: "Dock bell", shape: "tall", sample: true, note: "One slow detail shot, used to open a story." },
    { id: "potter", file: "potter", title: "The potter", shape: "tall", sample: true, note: "A cartoon close-up of hands at work." }
  ],

  /* Six places on the pad. Places 1 and 4 are the tall ones.
     "product:color" shows clothes, "film:id" shows a film. */
  pads: {
    all:     ["vtech:black","hoodie:navy","film:lion","set:sand","beanie:navy","film:runway"],
    clothes: ["hoodie:sand","beanie:navy","vtech:gray","set:navy","hoodie:navy","vtech:black"],
    films:   ["film:runway","film:lion","film:field","film:bell","film:potter","vtech:gray"]
  }
};
