/* =========================================================
   products.js — the catalogue lives in public/api/products.json
   and is downloaded with fetch() when the app starts.
   To add a product: add a block to that file.
   ========================================================= */

// filled once by ProductsGate, before any page is drawn
export const products = [];

export const setProducts = (list) => products.splice(0, products.length, ...list);

export const trendingIds = ["galaxy-s24-ultra","sony-wh1000xm5","apple-watch-s9","keychron-q1-pro","macbook-air-m3","ipad-pro-11","voltix-nova-5g","voltix-strike-gaming-headset"];
