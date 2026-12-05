import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { FREE_SHIPPING_ABOVE, categoryName, formatPrice, searchProducts } from "../lib/helpers";
import { myOrders, orderStatus } from "../lib/server";
import SectionLink from "./SectionLink";

const iconSearch = (
  <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"></circle><path d="m16 16 4 4"></path></svg>
);
const iconUser = (
  <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"></circle><path d="M4.5 20c.7-4 3.2-6 7.5-6s6.8 2 7.5 6"></path></svg>
);
const iconCart = (
  <svg viewBox="0 0 24 24"><path d="M3 4h2l2.1 11.1a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 1.9-1.4L19 8H6"></path><circle cx="9" cy="20" r="1"></circle><circle cx="17" cy="20" r="1"></circle></svg>
);

function Header() {
  const store = useStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const startText = searchParams.get("q") || "";

  const [navOpen, setNavOpen] = useState(false);
  const [text, setText] = useState(startText);
  const [showResults, setShowResults] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const searchRef = useRef(null);
  const menuRef = useRef(null);
  const mobileInputRef = useRef(null);

  // keep the search box in sync with the address (?q=...)
  useEffect(function () { setText(startText); }, [startText]);

  // close the search results / account menu when clicking elsewhere
  useEffect(function () {
    function onClick(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowResults(false);
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    document.addEventListener("click", onClick);
    return function () { document.removeEventListener("click", onClick); };
  }, []);

  function onType(e) {
    setText(e.target.value);
    setShowResults(e.target.value.trim().length >= 2);
  }

  function submitSearch(e) {
    e.preventDefault();
    const q = text.trim();
    if (!q) return;
    setShowResults(false);
    setMobileOpen(false);
    navigate("/shop?q=" + encodeURIComponent(q));
  }

  function toggleMobile() {
    const next = !mobileOpen;
    setMobileOpen(next);
    if (next) setTimeout(function () { if (mobileInputRef.current) mobileInputRef.current.focus(); }, 50);
  }

  function showOrders() {
    setMenuOpen(false);
    const orders = myOrders(store.user);
    store.showPopup(
      <div>
        <h3>My orders</h3>
        <p className="modal-sub">{orders.length ? "Your recent orders on Voltix." : "You have not placed any orders yet."}</p>
        {orders.map(function (o) {
          const names = [];
          for (let i = 0; i < o.items.length; i++) names.push(o.items[i].name + " × " + o.items[i].qty);
          return (
            <div className="order-card" key={o.id}>
              <div className="order-top"><b>{o.id}</b><span className="pill">{orderStatus(o)}</span></div>
              <small>
                {new Date(o.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · <b>{formatPrice(o.total)}</b> · {o.payment}
              </small>
              <small>{names.join(", ")}</small>
            </div>
          );
        })}
      </div>
    );
  }

  function logout() {
    store.logOut();
    store.showToast("You have been logged out");
    setMenuOpen(false);
  }

  // results shown under the search box
  let results = [];
  if (showResults && text.trim().length >= 2) results = searchProducts(text.trim()).slice(0, 6);

  const user = store.user;
  const wishCount = store.wishlist.length;

  return (
    <div>
      <div className="announcement">
        <div className="container">
          <strong>FREE EXPRESS SHIPPING</strong> on orders over {formatPrice(FREE_SHIPPING_ABOVE)} <span>•</span> <Link to="/shop">Shop the latest tech</Link>
        </div>
      </div>

      <header>
        <nav className="nav container" aria-label="Main">
          <Link to="/" className="logo"><i className="logo-mark"></i>volt<span>ix</span></Link>
          <input type="checkbox" id="nav-toggle" className="nav-toggle" checked={navOpen} onChange={function (e) { setNavOpen(e.target.checked); }} />
          <label htmlFor="nav-toggle" className="nav-burger" aria-label="Open menu" aria-controls="nav-links"><span></span><span></span><span></span></label>
          <div className="nav-links" id="nav-links" onClick={function () { setNavOpen(false); }}>
            <SectionLink section="categories">Categories</SectionLink>
            <Link to="/shop">Shop</Link>
            <Link to="/shop?deals=1" className="sale">Flash deals</Link>
            <SectionLink section="brands">Brands</SectionLink>
            <Link to="/shop?wishlist=1">Wishlist <span className="nav-wish-count">{wishCount ? "(" + wishCount + ")" : ""}</span></Link>
          </div>

          <form className="search" id="nav-search-form" role="search" autoComplete="off" onSubmit={submitSearch} ref={searchRef}>
            {iconSearch}
            <input id="nav-search" name="q" type="search" placeholder="Search products..." aria-label="Search products"
              value={text} onChange={onType}
              onKeyDown={function (e) { if (e.key === "Escape") setShowResults(false); }} />
            <div className="search-results" id="search-results" hidden={!showResults}>
              {results.length === 0 ? (
                <div className="sr-empty">No products found for “{text.trim()}”</div>
              ) : (
                <div>
                  {results.map(function (p) {
                    return (
                      <Link className="sr-item" to={"/product?id=" + encodeURIComponent(p.id)} key={p.id} onClick={function () { setShowResults(false); }}>
                        <img src={p.images[0]} alt="" />
                        <span><b>{p.name}</b><small>{formatPrice(p.price)} · {categoryName(p.cat)}</small></span>
                      </Link>
                    );
                  })}
                  <Link className="sr-all" to={"/shop?q=" + encodeURIComponent(text.trim())} onClick={function () { setShowResults(false); }}>See all results →</Link>
                </div>
              )}
            </div>
          </form>

          <div className="nav-actions" ref={menuRef}>
            <button className="icon-btn search-toggle" id="search-toggle" type="button" aria-label="Search" onClick={toggleMobile}>{iconSearch}</button>
            {user ? (
              <a className="icon-btn has-user" id="acct-btn" aria-label="Account" href="#"
                onClick={function (e) { e.preventDefault(); setMenuOpen(!menuOpen); }}>
                {(user.first[0] || "U").toUpperCase()}
              </a>
            ) : (
              <Link className="icon-btn" id="acct-btn" aria-label="Account" to="/login">{iconUser}</Link>
            )}
            <Link className="icon-btn" aria-label="Shopping cart" to="/cart">
              {iconCart}
              <span className="count" hidden={store.cartCount === 0}>{store.cartCount}</span>
            </Link>

            {user && (
              <div className="acct-menu" hidden={!menuOpen}>
                <div className="acct-who"><b>Hi, {user.first}</b><small>{user.email}</small></div>
                <button type="button" onClick={showOrders}>My orders</button>
                <Link to="/shop?wishlist=1" onClick={function () { setMenuOpen(false); }}>My wishlist</Link>
                <Link to="/cart" onClick={function () { setMenuOpen(false); }}>My cart</Link>
                <button type="button" className="danger" onClick={logout}>Log out</button>
              </div>
            )}
          </div>
        </nav>
      </header>

      <form className={"mobile-search" + (mobileOpen ? " open" : "")} id="mobile-search" role="search" onSubmit={submitSearch}>
        <input name="q" type="search" placeholder="Search products..." aria-label="Search products"
          value={text} onChange={function (e) { setText(e.target.value); }} ref={mobileInputRef} />
      </form>
    </div>
  );
}

export default Header;
