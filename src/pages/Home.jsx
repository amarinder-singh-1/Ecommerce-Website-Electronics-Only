import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";
import { products, trendingIds } from "../data/products";
import { findProduct, getData, saveData } from "../lib/helpers";

const categoryCards = [
  { key: "smartphones", label: "Smartphones", img: "images/4.png", alt: "Smartphone" },
  { key: "audio", label: "Audio", img: "images/2.png", alt: "Headphones" },
  { key: "gaming", label: "Gaming", img: "images/9.png", alt: "Gaming controller" },
  { key: "computers", label: "Computers", img: "images/1.png", alt: "Laptop" },
  { key: "wearables", label: "Wearables", img: "images/7.png", alt: "Smartwatch" },
  { key: "accessories", label: "Accessories", img: "images/3.png", alt: "Tech accessories" }
];

function twoDigits(n) {
  return String(n).padStart(2, "0");
}

/* seconds left until midnight, split into hours / mins / secs */
function timeLeft() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const left = Math.floor((midnight - now) / 1000);
  return [Math.floor(left / 3600), Math.floor(left % 3600 / 60), left % 60];
}

function Home() {
  const store = useStore();
  const [time, setTime] = useState(timeLeft());
  const [email, setEmail] = useState("");

  useEffect(function () {
    document.title = "Voltix — Future Electronics";
  }, []);

  // flash deal countdown (counts down to midnight)
  useEffect(function () {
    const timer = setInterval(function () { setTime(timeLeft()); }, 1000);
    return function () { clearInterval(timer); };
  }, []);

  function subscribe(e) {
    e.preventDefault();
    const list = getData("voltix_newsletter", []);
    list.push(email.trim().toLowerCase());
    saveData("voltix_newsletter", list);
    setEmail("");
    store.showToast("Subscribed! Watch your inbox for tech drops.");
  }

  function countIn(cat) {
    let n = 0;
    for (let i = 0; i < products.length; i++) {
      if (products[i].cat === cat) n++;
    }
    return n + (n === 1 ? " product" : " products");
  }

  return (
    <div>
      {/* The loader hides itself with a CSS animation after about 2 seconds */}
      <div id="site-loader" aria-label="Loading Voltix">
        <div className="loader-content">
          <div className="loader-logo">⚡</div>
          <div className="loader-brand">volt<span>ix</span></div>
          <div className="loader-text">Loading your experience</div>
          <div className="loader-progress"><span></span></div>
        </div>
      </div>

      <main>
        <div className="container hero">
          <section className="hero-card">
            <div className="hero-pills"><span>New Generation</span><span>Free delivery</span></div>
            <div className="hero-copy">
              <div className="eyebrow">Sound reimagined</div>
              <h1>Feel every<br />beat, deeply.</h1>
              <p>Discover extraordinary sound with the all-new AirPods Max. Immersive audio, elevated design, made for your world.</p>
              <Link className="button" to="/shop?cat=audio">Explore collection <span className="arrow">→</span></Link>
            </div>
            <img className="hero-product" src="images/15.png" alt="Premium headphones" style={{ width: "27%", height: "auto" }} />
          </section>

          <div className="trust-row">
            <div className="trust"><div className="trust-icon">⚡</div><div><b>Fast delivery</b><small>Same day dispatch</small></div></div>
            <div className="trust"><div className="trust-icon">↻</div><div><b>Easy returns</b><small>7 days to decide</small></div></div>
            <div className="trust"><div className="trust-icon">⌘</div><div><b>Secure payment</b><small>UPI, cards &amp; COD</small></div></div>
            <div className="trust"><div className="trust-icon">♡</div><div><b>Expert support</b><small>Chat with Volt 24/7</small></div></div>
          </div>
        </div>

        <section id="categories" className="container">
          <div className="section-top">
            <div><div className="section-label">Find your gear</div><h2>Shop by category</h2></div>
            <Link className="view-all" to="/shop">View all categories →</Link>
          </div>
          <div className="categories">
            {categoryCards.map(function (c) {
              return (
                <Link to={"/shop?cat=" + c.key} className="category" key={c.key}>
                  <b>{c.label}</b><small>{countIn(c.key)}</small><img src={c.img} alt={c.alt} />
                </Link>
              );
            })}
          </div>
        </section>

        <section id="deals" className="container">
          <div className="deal-banner">
            <div className="eyebrow">Ends tonight at midnight</div>
            <h2>Flash deals.<br />Serious savings.</h2>
            <p>Save up to 40% on selected premium electronics.</p>
            <div className="timer" aria-label="Time left">
              <div className="time"><b>{twoDigits(time[0])}</b><span>Hours</span></div>
              <div className="time"><b>{twoDigits(time[1])}</b><span>Mins</span></div>
              <div className="time"><b>{twoDigits(time[2])}</b><span>Secs</span></div>
            </div>
            <Link className="button" to="/shop?deals=1" style={{ marginTop: "22px" }}>Shop the deals <span className="arrow">→</span></Link>
            <img className="deal-image" src="images/4.png" alt="Smartphone on sale" />
          </div>
        </section>

        <section id="products" className="container">
          <div className="section-top">
            <div><div className="section-label">Curated for you</div><h2>Trending right now</h2></div>
            <Link className="view-all" to="/shop">Shop all products →</Link>
          </div>
          <div className="products" id="trending-grid">
            {trendingIds.map(function (id) {
              const p = findProduct(id);
              return p ? <ProductCard product={p} key={id} /> : null;
            })}
          </div>
        </section>

        <section id="brands" className="container">
          <div className="feature-grid">
            <article className="feature-main">
              <div className="eyebrow">Next-level gaming</div>
              <h2>Everything you need to play without limits.</h2>
              <p>Build your ultimate setup with our handpicked gaming essentials.</p>
              <Link className="button" to="/shop?cat=gaming">Shop gaming <span className="arrow">→</span></Link>
              <img src="images/9.png" alt="Gaming headphones" />
            </article>
            <div className="feature-side">
              <article className="side-card">
                <h3>Elevate your desk</h3>
                <p>Modern tech for your workspace.</p>
                <Link to="/shop?cat=computers">Shop workspaces →</Link>
                <img src="images/8.png" alt="Desk keyboard" />
              </article>
              <article className="side-card">
                <h3>Gear up your everyday</h3>
                <p>Chargers, cables and handy accessories.</p>
                <Link to="/shop?cat=accessories">Shop accessories →</Link>
                <img src="images/3.png" alt="Tech accessories" />
              </article>
            </div>
          </div>
        </section>

        <div className="newsletter-wrap">
          <div className="container newsletter">
            <div>
              <h2>Tech drops, straight to your inbox.</h2>
              <p>Be first to know about new arrivals, exclusive offers and more.</p>
            </div>
            <form className="email-form" onSubmit={subscribe}>
              <input type="email" aria-label="Your email address" placeholder="Enter your email address" required
                value={email} onChange={function (e) { setEmail(e.target.value); }} />
              <button type="submit">Subscribe</button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Home;
