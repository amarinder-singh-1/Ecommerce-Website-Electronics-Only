import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";

// links in the Help column open the chatbot with a question
const helpLinks = [
  ["Contact us", "How can I contact support?"],
  ["Shipping & Delivery", "Tell me about shipping and delivery"],
  ["Returns & Refunds", "What is your returns and refund policy?"],
  ["Track your order", "Track my order"],
  ["FAQs", "What offers and promo codes are available?"]
];

function Footer() {
  const store = useStore();

  function dummy(e) {
    e.preventDefault();
  }

  return (
    <footer>
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="logo"><i className="logo-mark"></i>volt<span>ix</span></Link>
            <p className="footer-about">The destination for people who live for great technology. Better gear, better every day.</p>
            <div className="socials">
              <a href="#" className="social" onClick={dummy}>f</a>
              <a href="#" className="social" onClick={dummy}>𝕏</a>
              <a href="#" className="social" onClick={dummy}>ig</a>
              <a href="#" className="social" onClick={dummy}>in</a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Shop</h4>
            <Link to="/shop?cat=smartphones">Smartphones</Link>
            <Link to="/shop?cat=computers">Laptops &amp; Tablets</Link>
            <Link to="/shop?cat=audio">Audio</Link>
            <Link to="/shop?cat=gaming">Gaming</Link>
            <Link to="/shop?cat=accessories">Accessories</Link>
          </div>

          <div className="footer-col">
            <h4>Help</h4>
            {helpLinks.map(function (item) {
              return (
                <a href="#" key={item[0]} onClick={function (e) { e.preventDefault(); store.askChatbot(item[1]); }}>{item[0]}</a>
              );
            })}
          </div>

          <div className="footer-col">
            <h4>About Voltix</h4>
            <a href="#" onClick={dummy}>Our story</a>
            <a href="#" onClick={dummy}>Careers</a>
            <a href="#" onClick={dummy}>Stores</a>
            <a href="#" onClick={dummy}>Terms &amp; Conditions</a>
            <a href="#" onClick={dummy}>Privacy policy</a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Voltix Electronics. All rights reserved.</span>
          <div className="payments">
            <span className="pay">VISA</span>
            <span className="pay">mastercard</span>
            <span className="pay">UPI</span>
            <span className="pay">RuPay</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
