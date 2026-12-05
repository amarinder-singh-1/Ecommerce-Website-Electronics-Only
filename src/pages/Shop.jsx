import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";
import { products } from "../data/products";
import { CATEGORIES, PER_PAGE, categoryName, discountPercent, formatPrice } from "../lib/helpers";
import { loadProducts, withTimeout } from "../lib/server";

/* The page waits for the product list to "download" first (a Promise),
   then shows the real shop. The key makes the shop start fresh
   whenever the address (?cat=, ?q=, ...) changes. */
function Shop() {
  const location = useLocation();
  const [status, setStatus] = useState("loading");
  const [errorText, setErrorText] = useState("");

  useEffect(function () {
    withTimeout(loadProducts(), 5000)
      .then(function () { setStatus("ready"); })
      .catch(function (err) { setErrorText(err.message); setStatus("error"); });
  }, []);

  if (status === "ready") return <ShopPage key={location.search} />;

  return (
    <div>
      <div className="page-banner">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span>/</span>Shop</div>
          <h1>All Products</h1>
        </div>
      </div>
      <main>
        <div className="container shop-layout">
          <div></div>
          <div>
            {status === "loading" ? (
              <div className="shop-products">
                <div className="skeleton"></div><div className="skeleton"></div><div className="skeleton"></div>
                <div className="skeleton"></div><div className="skeleton"></div><div className="skeleton"></div>
              </div>
            ) : (
              <div className="shop-empty">
                <div className="empty-ico">⚠️</div>
                <h3>Something went wrong</h3>
                <p>{errorText}</p>
                <button className="btn-primary" type="button" onClick={function () { window.location.reload(); }}>Try again</button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function ShopPage() {
  const store = useStore();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  // the categories listed in the address, like ?cat=audio,gaming
  const startCats = [];
  const catParts = (params.get("cat") || "").split(",");
  for (let i = 0; i < catParts.length; i++) {
    for (let j = 0; j < CATEGORIES.length; j++) {
      if (CATEGORIES[j].key === catParts[i]) startCats.push(catParts[i]);
    }
  }

  // current filter settings
  const [cats, setCats] = useState(startCats);
  const [brands, setBrands] = useState([]);
  const [minText, setMinText] = useState("");
  const [maxText, setMaxText] = useState("");
  const [min, setMin] = useState(0);
  const [max, setMax] = useState(0);
  const [rating, setRating] = useState(0);
  const [sort, setSort] = useState(params.get("sort") || "featured");
  const [q, setQ] = useState((params.get("q") || "").trim());
  const [page, setPage] = useState(1);
  const [deals, setDeals] = useState(params.get("deals") === "1");
  const [wishlistOnly, setWishlistOnly] = useState(params.get("wishlist") === "1");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // all brand names, sorted
  const brandNames = [];
  for (let i = 0; i < products.length; i++) {
    if (brandNames.indexOf(products[i].brand) === -1) brandNames.push(products[i].brand);
  }
  brandNames.sort();

  // pick the products that match the filters, then sort them
  function getFilteredProducts() {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = [];
    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      const all = (p.name + " " + p.brand + " " + categoryName(p.cat)).toLowerCase();
      let matches = true;
      for (let j = 0; j < words.length; j++) {
        if (all.indexOf(words[j]) === -1) matches = false;
      }
      if (!matches) continue;
      if (cats.length && cats.indexOf(p.cat) === -1) continue;
      if (brands.length && brands.indexOf(p.brand) === -1) continue;
      if (min && p.price < min) continue;
      if (max && p.price > max) continue;
      if (rating && p.rating < rating) continue;
      if (deals && discountPercent(p) < 10) continue;
      if (wishlistOnly && !store.inWishlist(p.id)) continue;
      list.push(p);
    }
    if (sort === "price-asc") list.sort(function (a, b) { return a.price - b.price; });
    if (sort === "price-desc") list.sort(function (a, b) { return b.price - a.price; });
    if (sort === "rating") list.sort(function (a, b) { return b.rating - a.rating; });
    if (sort === "discount") list.sort(function (a, b) { return discountPercent(b) - discountPercent(a); });
    if (sort === "new") list.sort(function (a, b) { return (b.badge === "NEW") - (a.badge === "NEW"); });
    return list;
  }

  function pageTitle() {
    if (wishlistOnly) return "Your Wishlist";
    if (deals) return "Flash Deals";
    if (q) return "Results for “" + q + "”";
    if (cats.length === 1) return categoryName(cats[0]);
    return "All Products";
  }

  const list = getFilteredProducts();
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const currentPage = Math.min(page, pages);
  const start = (currentPage - 1) * PER_PAGE;
  const shown = list.slice(start, start + PER_PAGE);
  const title = pageTitle();

  useEffect(function () {
    document.title = title + " — Voltix";
  }, [title]);

  /* ----- changing filters ----- */
  function toggleInList(list, value) {
    const result = [];
    let found = false;
    for (let i = 0; i < list.length; i++) {
      if (list[i] === value) found = true;
      else result.push(list[i]);
    }
    if (!found) result.push(value);
    return result;
  }

  function changeCat(key) {
    setCats(toggleInList(cats, key));
    setWishlistOnly(false);
    setPage(1);
  }

  function changeBrand(name) {
    setBrands(toggleInList(brands, name));
    setPage(1);
  }

  function applyPrice() {
    setMin(Number(minText) || 0);
    setMax(Number(maxText) || 0);
    setPage(1);
  }

  function applyClicked() {
    applyPrice();
    setFiltersOpen(false);
    scrollToToolbar();
  }

  function scrollToToolbar() {
    const el = document.querySelector(".shop-toolbar");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function goToPage(n) {
    setPage(n);
    scrollToToolbar();
  }

  function resetFilters() {
    setCats([]); setBrands([]); setMin(0); setMax(0); setRating(0);
    setMinText(""); setMaxText("");
    setQ(""); setDeals(false); setWishlistOnly(false); setPage(1);
  }

  function emptyButtonClicked() {
    if (wishlistOnly) navigate("/shop");
    else resetFilters();
  }

  function removeChip(kind, value) {
    if (kind === "q") setQ("");
    if (kind === "cat") setCats(toggleInList(cats, value));
    if (kind === "brand") setBrands(toggleInList(brands, value));
    if (kind === "price") { setMin(0); setMax(0); setMinText(""); setMaxText(""); }
    if (kind === "rating") setRating(0);
    if (kind === "deals") setDeals(false);
    setPage(1);
  }

  /* small tags showing the active filters */
  const chips = [];
  if (q) chips.push({ kind: "q", value: "", text: "Search: " + q });
  for (let i = 0; i < cats.length; i++) chips.push({ kind: "cat", value: cats[i], text: categoryName(cats[i]) });
  for (let i = 0; i < brands.length; i++) chips.push({ kind: "brand", value: brands[i], text: brands[i] });
  if (min || max) chips.push({ kind: "price", value: "", text: (min ? formatPrice(min) : "₹0") + " – " + (max ? formatPrice(max) : "any") });
  if (rating) chips.push({ kind: "rating", value: "", text: rating + "★ & up" });
  if (deals) chips.push({ kind: "deals", value: "", text: "Flash deals" });

  /* page numbers */
  const pageLinks = [];
  if (pages > 1) {
    pageLinks.push(
      <a href="#" key="prev" className={currentPage === 1 ? "disabled" : ""}
        onClick={function (e) { e.preventDefault(); if (currentPage > 1) goToPage(currentPage - 1); }}>‹</a>
    );
    for (let i = 1; i <= pages; i++) {
      pageLinks.push(
        <a href="#" key={i} className={i === currentPage ? "active" : ""}
          onClick={function (e) { e.preventDefault(); goToPage(i); }}>{i}</a>
      );
    }
    pageLinks.push(
      <a href="#" key="next" className={currentPage === pages ? "disabled" : ""}
        onClick={function (e) { e.preventDefault(); if (currentPage < pages) goToPage(currentPage + 1); }}>›</a>
    );
  }

  return (
    <div>
      <div className="page-banner">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span>/</span><span style={{ margin: 0, color: "inherit" }}>{title}</span></div>
          <h1 id="page-title">{title}</h1>
        </div>
      </div>

      <main>
        <div className="container shop-layout">
          <input type="checkbox" id="filters-toggle" className="filters-toggle-input" checked={filtersOpen}
            onChange={function (e) { setFiltersOpen(e.target.checked); }} />
          <label htmlFor="filters-toggle" className="filters-toggle-btn">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><path d="M4 6h16M7 12h10M10 18h4"></path></svg>
            Filters
          </label>

          <aside className="filters">
            <h4>Filters</h4>
            <div className="filter-group">
              <div className="f-title">Category</div>
              <div id="filter-cats">
                {CATEGORIES.map(function (c) {
                  let n = 0;
                  for (let i = 0; i < products.length; i++) {
                    if (products[i].cat === c.key) n++;
                  }
                  return (
                    <div className="filter-option" key={c.key}>
                      <input type="checkbox" id={"cat-" + c.key} value={c.key} checked={cats.indexOf(c.key) !== -1}
                        onChange={function () { changeCat(c.key); }} />
                      <label htmlFor={"cat-" + c.key}>{c.label}</label><small>{n}</small>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="filter-group">
              <div className="f-title">Price range (₹)</div>
              <div className="price-inputs">
                <input type="number" id="price-min" min="0" placeholder="Min" aria-label="Minimum price in rupees"
                  value={minText} onChange={function (e) { setMinText(e.target.value); }} onBlur={applyPrice} />
                <span>—</span>
                <input type="number" id="price-max" min="0" placeholder="Max" aria-label="Maximum price in rupees"
                  value={maxText} onChange={function (e) { setMaxText(e.target.value); }} onBlur={applyPrice} />
              </div>
            </div>

            <div className="filter-group">
              <div className="f-title">Brand</div>
              <div id="filter-brands" className="filter-scroll">
                {brandNames.map(function (b, i) {
                  return (
                    <div className="filter-option" key={b}>
                      <input type="checkbox" id={"brand-" + i} value={b} checked={brands.indexOf(b) !== -1}
                        onChange={function () { changeBrand(b); }} />
                      <label htmlFor={"brand-" + i}>{b}</label>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="filter-group">
              <div className="f-title">Rating</div>
              <div className="filter-option"><input type="radio" name="rating" id="r0" value="0" checked={rating === 0} onChange={function () { setRating(0); setPage(1); }} /><label htmlFor="r0">Any rating</label></div>
              <div className="filter-option"><input type="radio" name="rating" id="r1" value="4" checked={rating === 4} onChange={function () { setRating(4); setPage(1); }} /><label htmlFor="r1">★★★★☆ &amp; up</label></div>
              <div className="filter-option"><input type="radio" name="rating" id="r2" value="4.5" checked={rating === 4.5} onChange={function () { setRating(4.5); setPage(1); }} /><label htmlFor="r2">★★★★★ 4.5 &amp; up</label></div>
            </div>
            <button className="button" type="button" id="apply-filters" style={{ width: "100%" }} onClick={applyClicked}>Apply filters</button>
          </aside>

          <div>
            <div className="shop-toolbar">
              <span id="shop-count">
                {list.length ? "Showing " + (start + 1) + "–" + (start + shown.length) + " of " + list.length + " products" : "No products found"}
              </span>
              <select id="sort-select" aria-label="Sort products" value={sort}
                onChange={function (e) { setSort(e.target.value); setPage(1); }}>
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="new">Newest first</option>
                <option value="rating">Top rated</option>
                <option value="discount">Biggest discount</option>
              </select>
            </div>

            <div className="chip-row" id="active-chips">
              {chips.map(function (c) {
                return (
                  <button type="button" className="chip" key={c.kind + c.value} onClick={function () { removeChip(c.kind, c.value); }}>
                    {c.text} ✕
                  </button>
                );
              })}
            </div>

            <div className="shop-products" id="shop-grid">
              {shown.length > 0 ? (
                shown.map(function (p) { return <ProductCard product={p} key={p.id} />; })
              ) : (
                <div className="shop-empty">
                  <div className="empty-ico">{wishlistOnly ? "♡" : "🔍"}</div>
                  <h3>{wishlistOnly ? "Your wishlist is empty" : "No products match your filters"}</h3>
                  <p>{wishlistOnly ? "Tap the heart on any product to save it here." : "Try removing a filter or searching for something else."}</p>
                  <button className="btn-primary" type="button" onClick={emptyButtonClicked}>{wishlistOnly ? "Browse products" : "Reset filters"}</button>
                </div>
              )}
            </div>

            <nav className="pagination" id="pagination" aria-label="Product pages">{pageLinks}</nav>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Shop;
