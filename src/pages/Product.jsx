import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";
import { products } from "../data/products";
import {
  FREE_SHIPPING_ABOVE, MAX_QTY, categoryName, discountPercent, findProduct, formatPrice, starText
} from "../lib/helpers";
import { checkDelivery, loadProducts, withTimeout } from "../lib/server";

/* One page for every product: #/product?id=<product id>.
   The product list "downloads" first (a Promise), then the page is drawn. */
function Product() {
  const [params] = useSearchParams();
  const id = params.get("id");
  const [status, setStatus] = useState("loading");
  const [errorText, setErrorText] = useState("");

  useEffect(function () {
    setStatus("loading");
    withTimeout(loadProducts(), 5000)
      .then(function () { setStatus("ready"); })
      .catch(function (err) { setErrorText(err.message); setStatus("error"); });
  }, []);

  useEffect(function () {
    window.scrollTo(0, 0);
  }, [id]);

  if (status === "ready") return <ProductPage key={id} id={id} />;

  return (
    <div>
      <div className="page-banner">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><span style={{ margin: 0, color: "inherit" }}>Loading…</span></div>
        </div>
      </div>
      <main>
        {status === "loading" ? (
          <div className="container"><div className="skeleton skeleton-wide"></div></div>
        ) : (
          <div className="container shop-empty">
            <div className="empty-ico">⚠️</div>
            <h3>Something went wrong</h3>
            <p>{errorText}</p>
            <button className="btn-primary" type="button" onClick={function () { window.location.reload(); }}>Try again</button>
          </div>
        )}
      </main>
    </div>
  );
}

function ProductPage(props) {
  const store = useStore();
  const navigate = useNavigate();
  const p = findProduct(props.id);

  const [mainImg, setMainImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [pin, setPin] = useState("");
  const [pinMsg, setPinMsg] = useState({ cls: "pin-msg", text: "" });

  useEffect(function () {
    document.title = (p ? p.name : "Product not found") + " — Voltix";
  }, [p]);

  if (!p) {
    return (
      <div>
        <div className="page-banner">
          <div className="container">
            <div className="breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><span style={{ margin: 0, color: "inherit" }}>Not found</span></div>
          </div>
        </div>
        <main>
          <div className="container shop-empty">
            <div className="empty-ico">😕</div>
            <h3>We couldn't find that product</h3>
            <p>It may have been removed, or the link is incorrect.</p>
            <Link className="btn-primary" to="/shop">Back to shop</Link>
          </div>
        </main>
      </div>
    );
  }

  const d = discountPercent(p);
  const liked = store.inWishlist(p.id);
  const maxQty = Math.min(MAX_QTY, p.stock);

  let stockClass = "";
  let stockText = "In stock — ships within 24 hours";
  if (p.stock <= 10) {
    stockClass = "low";
    stockText = "Only " + p.stock + " left — order soon";
  }

  // quantity box
  function setQuantity(n) {
    setQty(Math.max(1, Math.min(maxQty, n || 1)));
  }
  function increase() {
    if (qty >= maxQty) store.showToast("Maximum " + maxQty + " per order", "error");
    setQuantity(qty + 1);
  }

  function addClicked() {
    store.addToCart(p.id, qty);
    store.showToast("Added " + qty + " to cart");
  }
  function buyClicked() {
    store.addToCart(p.id, qty);
    navigate("/cart");
  }
  function wishClicked() {
    const nowLiked = store.toggleWishlist(p.id);
    store.showToast(nowLiked ? "Saved to wishlist" : "Removed from wishlist");
  }

  // delivery date checker
  function checkPincode() {
    setPinMsg({ cls: "pin-msg", text: "Checking delivery…" });
    checkDelivery(pin.trim(), p.price)
      .then(function (text) { setPinMsg({ cls: "pin-msg ok", text: text }); })
      .catch(function (err) { setPinMsg({ cls: "pin-msg err", text: err.message }); });
  }

  // related products: same category first, then the rest
  const related = [];
  for (let i = 0; i < products.length; i++) {
    if (products[i].cat === p.cat && products[i].id !== p.id) related.push(products[i]);
  }
  for (let i = 0; i < products.length; i++) {
    if (related.length < 4 && products[i].id !== p.id && related.indexOf(products[i]) === -1) related.push(products[i]);
  }

  return (
    <div>
      <div className="page-banner">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span>
            <span style={{ margin: 0, color: "inherit" }}><Link to={"/shop?cat=" + p.cat}>{categoryName(p.cat)}</Link></span><span>/</span>
            <span style={{ margin: 0, color: "inherit" }}>{p.name.length > 40 ? p.name.slice(0, 40) + "…" : p.name}</span>
          </div>
        </div>
      </div>

      <main>
        <div className="container product-detail">
          <div className="gallery">
            <div className="gallery-main dyn"><img id="pd-main" src={p.images[mainImg]} alt={p.name} /></div>
            {p.images.length > 1 && (
              <div className="gallery-thumbs">
                {p.images.map(function (src, i) {
                  return (
                    <button type="button" key={src} className={"thumb-btn " + (i === mainImg ? "active" : "")}
                      aria-label={"Show image " + (i + 1)} onClick={function () { setMainImg(i); }}>
                      <img src={src} alt="" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pd-info">
            <div className="rating">{starText(p.rating)} <em>{p.rating.toFixed(1)} · {p.count} reviews</em></div>
            <h1>{p.name}</h1>
            <div className="pd-price">
              <div className="price">{formatPrice(p.price)}</div>
              {p.old ? <span className="old-price">{formatPrice(p.old)}</span> : null}
              {p.old ? <span className="pd-discount">{d}% OFF</span> : null}
            </div>
            <div className="pd-tax">Inclusive of all taxes (GST). Free shipping above {formatPrice(FREE_SHIPPING_ABOVE)}.</div>
            <div className={"pd-stock " + stockClass}>{stockText}</div>
            <p className="pd-desc">{p.desc}</p>
            <ul className="pd-specs">
              {p.specs.map(function (s) {
                return <li key={s[0]}><b>{s[0]}</b> <span>{s[1]}</span></li>;
              })}
            </ul>

            <div className="pd-actions">
              <div className="qty-select">
                <button type="button" aria-label="Decrease quantity" onClick={function () { setQuantity(qty - 1); }}>−</button>
                <input type="text" value={qty} inputMode="numeric" aria-label="Quantity"
                  onChange={function (e) { setQty(e.target.value === "" ? "" : parseInt(e.target.value, 10) || 1); }}
                  onBlur={function () { setQuantity(parseInt(qty, 10)); }} />
                <button type="button" aria-label="Increase quantity" onClick={increase}>+</button>
              </div>
              <button className="btn-primary" type="button" onClick={addClicked}>Add to cart</button>
              <button className={"btn-outline wish-btn " + (liked ? "active" : "")} type="button" aria-label="Add to wishlist" onClick={wishClicked}>
                {liked ? "♥" : "♡"}
              </button>
            </div>
            <button className="buy-now" type="button" onClick={buyClicked}>Buy it now</button>

            <div className="pincode">
              <input type="text" inputMode="numeric" maxLength={6} placeholder="Enter 6-digit pincode" aria-label="Delivery pincode"
                value={pin} onChange={function (e) { setPin(e.target.value); }}
                onKeyDown={function (e) { if (e.key === "Enter") checkPincode(); }} />
              <button type="button" onClick={checkPincode}>Check delivery</button>
            </div>
            <div className={pinMsg.cls} id="pin-msg">{pinMsg.text}</div>
            <ul className="pd-perks"><li>7-day easy returns</li><li>Cash on delivery available</li><li>Brand warranty &amp; GST invoice</li></ul>
          </div>
        </div>

        <section className="container pd-sec">
          <div className="section-top"><div><div className="section-label">What buyers say</div><h2>Customer reviews</h2></div></div>
          <div className="reviews-grid">
            {p.reviews.map(function (r) {
              return (
                <div className="review" key={r[0]}>
                  <div className="rating">{starText(r[1])}</div>
                  <p>{r[2]}</p>
                  <small><b>{r[0]}</b> · Verified buyer</small>
                </div>
              );
            })}
          </div>
        </section>

        <section className="container pd-sec">
          <div className="section-top related-heading"><div><div className="section-label">You might also like</div><h2>Related products</h2></div></div>
          <div className="products" id="related-grid">
            {related.slice(0, 4).map(function (x) { return <ProductCard product={x} key={x.id} />; })}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Product;
