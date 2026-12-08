/* =====================================================================
   AL-NASR · NUTS & DRY FRUITS PRODUCT DATA   (src/nutsData.js)
   ---------------------------------------------------------------------
   EDIT PRICES HERE ONLY.
   Every product has its own "100g" and "1kg" price (in ₹).
   To use your own photo for a product, change its file name in IMAGE_FILES.
   ===================================================================== */

/* ---------- ONE IMAGE FILE PER PRODUCT ----------
   All photos live in  src/assets/nuts/ .
   To change a product's photo, change the file name on its line.        */
const IMAGE_FILES = {
  "nut-dry-mango-slices":     "dry-mango.png",
  "nut-blackberry":           "blackberry.png",
  "nut-jackfruit":            "dry-jackfruit.png",
  "nut-dry-nuts-fruit-mix":   "dry-nut.png",
  "nut-protein-beans":        "protein.png",
  "nut-dry-mix-vegetables":   "dry-vegetable.png",
  "nut-black-kishmish":       "black-kishmish.png",
  "nut-afghan-kishmish":      "afghan-kishmish.png",
  "nut-dry-dates":            "dry-dates.png",
  "nut-munnaka-raisins":      "munnakka.png",
  "nut-dry-mixed-nuts":       "dry-mixed-nuts.png",
  "nut-macadamia":            "macadamia.png",
  "nut-flax-seeds":           "flax-seeds.png",
  "nut-watermelon-seeds":     "watermelon-seeds.png",
  "nut-pumpkin-seeds":        "pumpkin-seeds.png",
  "nut-green-kiwi":           "green-kiwi.png",
  "nut-pistachios":           "pistachios.png",
  "nut-pista-giri":           "pista-giri.png",
  "nut-walnut":               "walnut.png",
  "nut-pecan":                "pecan.png",
  "nut-pepper-cashew":        "pepper-cashew.png",
  "nut-cashew-240":           "cashew-240.png",
  "nut-cashew-320":           "cashew-320.png",
  "nut-roasted-cashew":       "roasted.png",   // NEW
  "nut-salt-cashew":          "salt.png",      // NEW
  "nut-shelled-pistachios":   "shelled-pistachios.png",
  "nut-roasted-almonds":      "roasted-almonds.png",
  "nut-jumbo-almonds":        "jumbo-almonds.png",
  "nut-almonds":              "almonds.png",
  "nut-sunflower-seeds":      "sunflower-seeds.png",
  "nut-dried-strawberry":     "dried-strawberry.png",
  "nut-pineapple-slices":     "pineapple-slices.png",
  "nut-dried-orange":         "orange.png",     // NEW
};

/* ---------- finds the files (you don't need to touch this) ---------- */
const ASSET_FILES = import.meta.glob("./assets/**/*.{png,jpg,jpeg,webp,avif,svg,PNG,JPG,JPEG,WEBP}", {
  eager: true,
  query: "?url",
  import: "default",
});
const FILE_LIST = Object.entries(ASSET_FILES)
  .map(([p, url]) => ({ rel: p.toLowerCase().replace("./assets/", ""), url }))
  .filter((f) => /(^|\/)nuts\//.test(f.rel))
  .map((f) => ({ ...f, name: f.rel.split("/").pop() }));
const GENERIC = (FILE_LIST.find((f) => f.name === "image.png") || {}).url || "";

const resolveImages = (files) => {
  const out = {};
  const claimed = new Set();
  // 1) exact file names
  Object.entries(files).forEach(([id, file]) => {
    const hit = FILE_LIST.find((f) => f.name === String(file).toLowerCase());
    if (hit) {
      out[id] = hit.url;
      claimed.add(hit.url);
    }
  });
  // 2) best match by name for the rest
  Object.entries(files).forEach(([id, file]) => {
    if (out[id]) return;
    const tokens = String(file).toLowerCase().replace(/\.[a-z]+$/, "").split(/[^a-z0-9]+/).filter(Boolean);
    const hit = FILE_LIST.filter((f) => !claimed.has(f.url) && tokens.every((t) => f.name.includes(t))).sort(
      (x, y) => x.name.length - y.name.length
    )[0];
    out[id] = hit ? hit.url : GENERIC; // 3) plain image.png
  });
  return out;
};

export const IMAGES = resolveImages(IMAGE_FILES);

export const CURRENCY = "₹";

/* The only two sizes sold */
export const WEIGHTS = ["100g", "1kg"];
export const WEIGHT_LABELS = { "100g": "100 Gram", "1kg": "1 KG" };

/* ---------- THE PRODUCTS (prices in ₹ — edit freely) ----------
   ORDER ON THE PAGE = ORDER IN THIS LIST.
   Section 1: DRY FRUITS first.   Section 2: NUTS after.
   Products with  purchasable: false  and null prices show "Price soon"
   and cannot be added to the cart. When the price is confirmed, put the
   numbers in "prices" and delete the  purchasable: false  part.           */
export const NUTS_PRODUCTS = [
  /* ================= 1 · DRY FRUITS ================= */
  { id: "nut-dry-mango-slices",   name: "Dry Mango Slices",        desc: "Sun-sweet mango, gently dried with a soft, chewy bite.",          img: IMAGES["nut-dry-mango-slices"],   prices: { "100g": 85,   "1kg": 850 } },
  // NEW — set the real prices, then delete  purchasable: false
  // NEW — set the real prices, then delete  purchasable: false
  { id: "nut-dried-orange",       name: "Dried Orange",            desc: "Tangy-sweet dried orange slices with a bright citrus flavour.",   img: IMAGES["nut-dried-orange"],       prices: { "100g": null, "1kg": null }, purchasable: false },
  { id: "nut-blackberry",         name: "Blackberry",              desc: "Deep, tangy-sweet dried blackberries full of character.",         img: IMAGES["nut-blackberry"],         prices: { "100g": 95,   "1kg": 950 } },
  { id: "nut-jackfruit",          name: "Jackfruit",               desc: "Golden, tropical jackfruit with a naturally honeyed flavour.",    img: IMAGES["nut-jackfruit"],          prices: { "100g": 140,  "1kg": 1400 } },
  { id: "nut-green-kiwi",         name: "Green Kiwi",              desc: "Tangy-sweet dried kiwi slices with a bright, fresh character.",   img: IMAGES["nut-green-kiwi"],         prices: { "100g": 110,  "1kg": 1100 } },
  { id: "nut-dried-strawberry",   name: "Dried Strawberry",        desc: "Ruby-red strawberries, tangy, sweet and beautifully tender.",     img: IMAGES["nut-dried-strawberry"],   prices: { "100g": 135,  "1kg": 1350 } },
  { id: "nut-pineapple-slices",   name: "Pineapple Slices",        desc: "Golden pineapple rings with a bright, tropical sweetness.",       img: IMAGES["nut-pineapple-slices"],   prices: { "100g": 105,  "1kg": 1050 } },
  { id: "nut-dry-dates",          name: "Dry Dates",               desc: "Firm, chewy dried dates with a rich, caramel-like sweetness.",    img: IMAGES["nut-dry-dates"],          prices: { "100g": 55,   "1kg": 550 } },
  { id: "nut-black-kishmish",     name: "Black Kishmish Seedless", desc: "Plump, dark seedless raisins with a deep natural sweetness.",     img: IMAGES["nut-black-kishmish"],     prices: { "100g": 110,  "1kg": 1100 } },
  { id: "nut-afghan-kishmish",    name: "Afghan Kishmish",         desc: "Golden Afghan raisins, soft, juicy and delicately sweet.",        img: IMAGES["nut-afghan-kishmish"],    prices: { "100g": 125,  "1kg": 1250 } },
  { id: "nut-munnaka-raisins",    name: "Munnaka Raisins",         desc: "Large, juicy munnaka raisins with a mellow, honeyed taste.",      img: IMAGES["nut-munnaka-raisins"],    prices: { "100g": 110,  "1kg": 1100 } },
  { id: "nut-dry-mix-vegetables", name: "Dry Mix Vegetables",      desc: "Crisp dried vegetables, light, colourful and full of flavour.",   img: IMAGES["nut-dry-mix-vegetables"], prices: { "100g": 120,  "1kg": 1200 } },

  /* ================= 2 · NUTS ================= */
  { id: "nut-pistachios",         name: "Pistachios",              desc: "Vivid green pistachios with a delicate, savoury richness.",       img: IMAGES["nut-pistachios"],         prices: { "100g": 210,  "1kg": 2100 } },
  { id: "nut-pista-shell-less",   name: "Pista Shell Less",        desc: "Fresh, shelled pistachios, convenient, green and full of flavour.", img: IMAGES["nut-shelled-pistachios"], prices: { "100g": 420,  "1kg": 4200 } },
  // { id: "nut-pista-giri",      name: "Pista Giri",              desc: "Shelled, vibrant pistachio kernels ready for sweets and baking.", img: IMAGES["nut-pista-giri"],         prices: { "100g": null, "1kg": null }, purchasable: false },
  { id: "nut-walnut",             name: "Walnut",                  desc: "Tender walnut kernels with a mellow, slightly sweet depth.",      img: IMAGES["nut-walnut"],             prices: { "100g": 185,  "1kg": 1850 } },
  { id: "nut-pecan",              name: "Pecan Nut",               desc: "Rich, maple-sweet pecans with a soft, buttery bite.",             img: IMAGES["nut-pecan"],              prices: { "100g": 290,  "1kg": 2900 } },
  { id: "nut-macadamia",          name: "Macadamia",               desc: "Buttery, creamy macadamias with a luxurious, smooth finish.",     img: IMAGES["nut-macadamia"],          prices: { "100g": 185,  "1kg": 1850 } },
  { id: "nut-cashew-240",         name: "Cashew 240",              desc: "Premium whole cashews, creamy, buttery and beautifully even.",    img: IMAGES["nut-cashew-240"],         prices: { "100g": 145,  "1kg": 1450 } },
  { id: "nut-cashew-320",         name: "Cashew 320",              desc: "Delicate whole cashews with a smooth, naturally sweet taste.",    img: IMAGES["nut-cashew-320"],         prices: { "100g": 120,  "1kg": 1200 } },
  { id: "nut-roasted-cashew",     name: "Roasted Cashew",          desc: "Golden roasted cashews with a warm, buttery crunch.",             img: IMAGES["nut-roasted-cashew"],     prices: { "100g": 155,  "1kg": 1550 } },
  { id: "nut-salt-cashew",        name: "Salt Cashew",             desc: "Crunchy cashews lightly roasted and finished with a pinch of salt.", img: IMAGES["nut-salt-cashew"],     prices: { "100g": 130,  "1kg": 1300 } },
  { id: "nut-pepper-cashew",      name: "Pepper Cashew",           desc: "Crunchy cashews roasted with a gentle kick of black pepper.",     img: IMAGES["nut-pepper-cashew"],      prices: { "100g": 145,  "1kg": 1450 } },
  { id: "nut-almonds",            name: "Almonds",                 desc: "Crisp, naturally sweet almonds, a timeless everyday favourite.", img: IMAGES["nut-almonds"],            prices: { "100g": 175,  "1kg": 1750 } },
  { id: "nut-jumbo-almonds",      name: "Jumbo Almonds",           desc: "Extra-large, crisp almonds with a rich, sweet flavour.",          img: IMAGES["nut-jumbo-almonds"],      prices: { "100g": 190,  "1kg": 1900 } },
  { id: "nut-roasted-almonds",    name: "Roasted Almonds",         desc: "Gently roasted almonds with a warm, golden crunch.",              img: IMAGES["nut-roasted-almonds"],    prices: { "100g": 180,  "1kg": 1800 } },
  // { id: "nut-dry-mixed-nuts",  name: "Dry Mixed Nuts",          desc: "A premium assortment of crunchy, lightly sweet nuts.",            img: IMAGES["nut-dry-mixed-nuts"],     prices: { "100g": 175,  "1kg": 1750 } },
  { id: "nut-dry-nuts-fruit-mix", name: "Dry Nuts & Fruit Mix",    desc: "A generous blend of nuts and dried fruits for everyday snacking.", img: IMAGES["nut-dry-nuts-fruit-mix"], prices: { "100g": 175,  "1kg": 1750 } },

  /* ================= 3 · SEEDS & BEANS ================= */
  { id: "nut-sunflower-seeds",    name: "Sunflower Seeds",         desc: "Light, nutty sunflower seeds with a satisfying crunch.",          img: IMAGES["nut-sunflower-seeds"],    prices: { "100g": 49,   "1kg": 490 } },
  { id: "nut-pumpkin-seeds",      name: "Pumpkin Seeds",           desc: "Green, crunchy pumpkin seeds with a toasty, earthy taste.",       img: IMAGES["nut-pumpkin-seeds"],      prices: { "100g": 110,  "1kg": 1100 } },
  { id: "nut-watermelon-seeds",   name: "Watermelon Seeds",        desc: "Light, crisp seeds with a delicate, nutty flavour.",              img: IMAGES["nut-watermelon-seeds"],   prices: { "100g": 95,   "1kg": 950 } },
  { id: "nut-flax-seeds",         name: "Flax Seeds",              desc: "Nutty, nutrient-rich seeds, perfect for smoothies and baking.",   img: IMAGES["nut-flax-seeds"],         prices: { "100g": 75,   "1kg": 750 } },
  { id: "nut-protein-beans",      name: "Protein Beans",           desc: "Crunchy, roasted and richly nourishing protein beans.",           img: IMAGES["nut-protein-beans"],      prices: { "100g": 95,   "1kg": 950 } },
];

/* ---------- small helpers ----------
   isPurchasable(product) → false for products without confirmed prices.
   getPrice(product, weight) → the ₹ price for "100g" / "1kg", or null.       */
export const getPrice = (product, weight) => {
  const p = product && product.prices ? product.prices[weight] : null;
  return typeof p === "number" ? p : null;
};
export const isPurchasable = (product) =>
  !!product && product.purchasable !== false && WEIGHTS.every((w) => getPrice(product, w) !== null);