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
        { id: "gray", name: "Gray", hex: "#c9cbcd", film: "winter-gray", photos: ["vtech-gray-1","vtech-gray-2"] } ] }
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
    all:     ["vtech:black","hoodie:navy","beanie:navy","film:runway","hoodie:sand","film:lion"],
    clothes: ["vtech:black","hoodie:navy","beanie:navy","vtech:gray","hoodie:sand","set:navy"],
    films:   ["film:runway","film:lion","film:field","vtech:gray","film:bell","film:potter"]
  }
};
