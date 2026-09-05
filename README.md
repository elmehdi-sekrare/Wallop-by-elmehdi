<div align="center">

# Wallop by El Mehdi

### A loud fizzy-fruit drinks shop: six flavours, 3D cans, a build-your-own six-pack and a Shopify checkout

Spinning WebGL cans, fruit that fills the screen as you scroll, a bag where you mix any six cans (or spell a word
with them), prices in Moroccan dirhams, and a checkout that hands the bag to Shopify. Responsive, static, deployed on Cloudflare.

[![Live demo](https://img.shields.io/badge/Live_demo-wallop--by--elmehdi.elmehdii.workers.dev-111111?style=for-the-badge&logo=cloudflare&logoColor=white)](https://wallop-by-elmehdi.elmehdii.workers.dev)

![HTML5](https://img.shields.io/badge/HTML5-static-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-custom-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![WebGL](https://img.shields.io/badge/WebGL-3D_cans-990000?style=flat-square&logo=webgl&logoColor=white)
![Shopify](https://img.shields.io/badge/Shopify-Storefront_API_2026--10-7AB55C?style=flat-square&logo=shopify&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-build_scripts-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white)

<br>

<a href="https://wallop-by-elmehdi.elmehdii.workers.dev"><img src="docs/hero.gif" alt="Tour of the site: the spinning Orange can on the home page, Count the fruit, the Apple page and Delivery" width="100%"></a>

</div>

<br>

## ✦ Highlights

- **3D cans**: every flavour has a WebGL can that turns, floats and melts into the fruit, with a fruit-fill scroll story ("This much is fruit")
- **Build a six-pack**: pick any six cans from six flavours, or type a word and spell it in cans; the bag counts packs, prices and the free-postage threshold, saved in the browser
- **Custom wordmark**: the header logo reads **WALLOP by El Mehdi**, built from the original WALLOP letter shapes so the added letters match the lettering
- **Shopify checkout**: the bag becomes a Storefront API `cartCreate` (one variant per flavour, a "Mixed six-pack" for mixes with the picked cans written on the order as `Cans` and `Mix`), country Morocco
- **Product import in one file**: `npm run csv` writes Shopify's product CSV (7 six-packs, MAD prices, descriptions, ingredients, photos) straight from the site
- **One build, safe output**: `site/` stays as is; the build applies my brand, contact details and MAD prices, and stops if an old detail is left
- **Responsive**: desktop, tablet and phone, with a phone menu and a full-page bag

<br>

## ✦ Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/desktop-home.webp" alt="Home page with the spinning Orange can and the WALLOP wordmark"><p align="center"><b>Home</b>: "Fizzy fruit that hits back"</p></td>
    <td width="50%"><img src="docs/desktop-juice.webp" alt="The juice page: six blood oranges in six cans of Orange"><p align="center"><b>The juice</b>: count the fruit</p></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/desktop-apple.webp" alt="Apple flavour page with the can, the price in MAD and Add six Apple"><p align="center"><b>Flavour</b>: Apple, 120 MAD for six</p></td>
    <td width="50%"><img src="docs/desktop-delivery.webp" alt="Delivery page: two days, usually, with postage prices"><p align="center"><b>Delivery</b>: postage in MAD</p></td>
  </tr>
</table>

### On phone

<p align="center"><img src="docs/phone.webp" alt="Apple, The juice and Delivery pages on a phone, with the WALLOP by El Mehdi wordmark" width="100%"></p>

<br>

## ✦ Pages

| Route | Page |
|---|---|
| `/` | Home: hero can, this much is fruit, pressed on Tuesday, the six flavours, build a six-pack |
| `/juice/` | The juice: how much fruit goes in each can |
| `/flavours/watermelon/` `/apple/` `/lemon/` `/lychee/` `/orange/` `/passion-fruit/` | Flavour pages: 3D can, ingredients, nutrition, add six |
| `/find-a-fridge/` | Stockist map |
| `/delivery/` | Postage and delivery times |
| `/privacy/` `/terms/` | Policies |

<br>

## ✦ Stack

| | |
|---|---|
| **Frontend** | Static HTML, CSS and vanilla JavaScript (WebGL cans, bag in `localStorage`) |
| **Checkout** | Shopify Storefront API 2026-10 (`cartCreate` → `checkoutUrl`), country MA, prices in MAD |
| **Build** | Node scripts, no dependencies (`scripts/build.mjs`, `scripts/content.mjs`, `scripts/logo.mjs`) |
| **Hosting** | Cloudflare Workers static assets (`wrangler.toml`) |

Based on the **Wallop** website template by [Visuvate](https://visuvate.com/), customised with my own details, branding, wordmark, MAD prices, Shopify checkout and Cloudflare deploy.

<br>

## ✦ Getting started

```bash
git clone https://github.com/elmehdi-sekrare/Wallop-by-elmehdi.git
cd Wallop-by-elmehdi
npm start          # build + serve → http://localhost:5340
```

No packages to install (Node 18+). Other commands:

```bash
npm run build      # site/ → dist/
npm run csv        # shopify-products.csv (SITE_URL=https://… for the photo links)
npm run variants   # Shopify variant IDs → site/shopify/variants.json (needs .env)
```

<br>

## ✦ Shopify

1. Copy `.env.example` to `.env` and fill in `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_TOKEN` (`.env` is never committed).
2. In Shopify: currency MAD, import `shopify-products.csv`, shipping 35 MAD and free from 360 MAD (three packs), like the site.
3. `npm run variants`, then commit `site/shopify/variants.json`. From then on the build turns the bag's "Pay" button into the Shopify checkout.

A mixed pack goes to Shopify as one "Mixed six-pack" line; the cans the shopper picked are on the order under **Cans** and **Mix**.

<br>

## ✦ Deploy

1. Cloudflare → Workers & Pages → Create → Import a repository → `Wallop-by-elmehdi`.
2. The build command (`node scripts/build.mjs`) and the output (`dist/`) come from `wrangler.toml`.
3. Settings → Build → Variables and secrets → add `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_TOKEN` as **Text** (the Storefront token is public), then redeploy. The build stops without them once `variants.json` is committed.

<br>

## ✦ Project structure

```
site/                    the template site (pages, WebGL assets, fonts), left as is
scripts/
  content.mjs            brand, contact details, badge, footer credit, GBP → MAD
  logo.mjs               the "WALLOP by El Mehdi" wordmark, built from the WALLOP letters
  build.mjs              site/ → dist/ (+ Shopify checkout when connected)
  products.mjs           the seven six-packs, read from the flavour pages
  shopify.mjs            API version, country, flavours → product handles
  shopify-csv.mjs        writes shopify-products.csv
  shopify-variants.mjs   reads the variant IDs from Shopify
  shopify-browser.js     the checkout in the browser (cartCreate → checkoutUrl)
  serve.mjs              local server for dist/
docs/                    README images
shopify-products.csv     Shopify product import file
wrangler.toml            Cloudflare config
```

<br>

## ✦ Contact

**El Mehdi Sekrare**: web developer, Mohammedia, Morocco

[![LinkedIn](https://img.shields.io/badge/LinkedIn-El_Mehdi_Sekrare-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/el-mehdi-sekrare-77000629b)
[![Email](https://img.shields.io/badge/Email-elmehdisekrare%40gmail.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:elmehdisekrare@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-elmehdi--sekrare-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/elmehdi-sekrare)
[![Portfolio](https://img.shields.io/badge/Portfolio-elmehdii.workers.dev-111111?style=flat-square&logo=cloudflare&logoColor=white)](https://portfolio.elmehdii.workers.dev/)
