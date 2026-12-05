import { useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { discountPercent, formatPrice, starText } from "../lib/helpers";

/* one product card (used on home, shop and product pages) */
function ProductCard(props) {
  const p = props.product;
  const store = useStore();
  const [added, setAdded] = useState(false);

  const d = discountPercent(p);
  const liked = store.inWishlist(p.id);
  const link = "/product?id=" + encodeURIComponent(p.id);

  let badge = null;
  if (d >= 10) badge = <span className="badge hot">-{d}%</span>;
  else if (p.badge) badge = <span className="badge">{p.badge}</span>;

  function addClicked() {
    store.addToCart(p.id, 1);
    store.showToast("Added to cart — " + (p.name.length > 36 ? p.name.slice(0, 36) + "…" : p.name));
    setAdded(true);
    setTimeout(function () { setAdded(false); }, 1100);
  }

  function wishClicked() {
    const nowLiked = store.toggleWishlist(p.id);
    store.showToast(nowLiked ? "Saved to wishlist" : "Removed from wishlist");
  }

  return (
    <article className="product">
      <div className="product-media">
        {badge}
        <button className={"wish " + (liked ? "active" : "")} type="button" aria-label="Toggle wishlist" onClick={wishClicked}>
          {liked ? "♥" : "♡"}
        </button>
        <Link to={link}><img src={p.images[0]} alt={p.name} loading="lazy" /></Link>
      </div>
      <div className="product-info">
        <div className="rating">{starText(p.rating)} <em>{p.rating.toFixed(1)} ({p.count})</em></div>
        <h3><Link to={link}>{p.name}</Link></h3>
        <div className="price-row">
          <div className="price">
            {formatPrice(p.price)}
            {p.old ? <span> <span className="old-price">{formatPrice(p.old)}</span></span> : null}
          </div>
          <button className={"cart-add" + (added ? " added" : "")} type="button" aria-label={"Add " + p.name + " to cart"} onClick={addClicked}>
            {added ? "✓" : "+"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
