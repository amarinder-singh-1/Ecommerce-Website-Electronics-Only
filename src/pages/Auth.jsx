import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { logIn, signUp } from "../lib/server";

/* login and signup share one page with two tabs.
   The tab switch is pure CSS (radio buttons), exactly like the old site. */
function Auth(props) {
  const store = useStore();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next") || "/";

  const [signupError, setSignupError] = useState("");
  const [loginError, setLoginError] = useState("");
  const [signup, setSignup] = useState({ first: "", last: "", email: "", password: "", confirm: "" });
  const [login, setLogin] = useState({ email: "", password: "", remember: false });
  const isSignup = props.mode === "signup";

  useEffect(function () {
    document.title = (isSignup ? "Sign Up" : "Log In") + " — Voltix";
  }, [isSignup]);

  // one change handler per form: the input's name says which value to update
  const changeHandler = (setForm) => ({ target: { name, type, value, checked } }) =>
    setForm((old) => ({ ...old, [name]: type === "checkbox" ? checked : value }));
  const onSignupChange = changeHandler(setSignup);
  const onLoginChange = changeHandler(setLogin);

  async function submitSignup(e) {
    e.preventDefault();
    const { first, last, email, password, confirm } = signup;
    setSignupError("");
    if (!first.trim() || !last.trim()) {
      setSignupError("Please enter your first and last name.");
      return;
    }
    if (!/[a-z]/i.test(password) || !/\d/.test(password)) {
      setSignupError("Password must include both letters and numbers.");
      return;
    }
    if (password !== confirm) {
      setSignupError("Passwords do not match.");
      return;
    }
    try {
      await signUp(first, last, email, password);
      store.refreshUser();
      store.showToast("Welcome to Voltix, " + first.trim() + "!");
      setTimeout(function () { navigate(next); }, 900);
    } catch (err) {
      setSignupError(err.message);
    }
  }

  async function submitLogin(e) {
    e.preventDefault();
    setLoginError("");
    try {
      await logIn(login.email, login.password, login.remember);
      store.refreshUser();
      store.showToast("Welcome back!");
      setTimeout(function () { navigate(next); }, 800);
    } catch (err) {
      setLoginError(err.message);
    }
  }

  function socialClicked(name) {
    store.showToast(name + " sign-in is not available — please use email", "error");
  }

  function forgotClicked(e) {
    e.preventDefault();
    store.showToast("Password reset is not available yet", "error");
  }

  return (
    <main>
      <div className="auth-wrap">
        <div className="auth-visual">
          <Link to="/" className="logo"><i className="logo-mark"></i>volt<span>ix</span></Link>
          <div className="eyebrow" style={{ color: "#9ff4dc" }}>{isSignup ? "Join Voltix" : "Welcome back"}</div>
          <h2>{isSignup ? "Create an account and shop smarter." : "Pick up right where you left off."}</h2>
          <p>
            {isSignup
              ? "Get personalized recommendations, faster checkout, and first access to every drop."
              : "Log in to track orders, manage your wishlist and check out faster next time."}
          </p>
          <ul className="auth-perks">
            <li>Order tracking in one place</li>
            <li>Saved addresses &amp; payment details</li>
            <li>Early access to flash deals</li>
          </ul>
        </div>

        <div className="auth-form-side">
          <div className="auth-box">
            <div className="eyebrow">Account</div>

            <input type="radio" name="authTab" id="auth-tab-signup" className="auth-tab-input" defaultChecked={isSignup} />
            <input type="radio" name="authTab" id="auth-tab-login" className="auth-tab-input" defaultChecked={!isSignup} />
            <div className="auth-toggle">
              <label htmlFor="auth-tab-signup">Sign up</label>
              <label htmlFor="auth-tab-login">Log in</label>
            </div>

            <div className="auth-panels">
              <div className="auth-panel" id="panel-signup">
                <h1>Create your account</h1>
                <p className="auth-sub">It only takes a minute.</p>
                <form id="signup-form" onSubmit={submitSignup}>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="firstName">First name</label>
                      <input type="text" id="firstName" value={signup.first} onChange={onSignupChange} name="first" placeholder="Arnav" autoComplete="given-name" required />
                    </div>
                    <div className="field">
                      <label htmlFor="lastName">Last name</label>
                      <input type="text" id="lastName" value={signup.last} onChange={onSignupChange} name="last" placeholder="Sharma" autoComplete="family-name" required />
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="signupEmail">Email address</label>
                    <input type="email" id="signupEmail" value={signup.email} onChange={onSignupChange} name="email" placeholder="you@example.com" autoComplete="email" required />
                  </div>
                  <div className="field">
                    <label htmlFor="signupPassword">Password</label>
                    <input type="password" id="signupPassword" value={signup.password} onChange={onSignupChange} name="password" placeholder="At least 8 characters" minLength={8} autoComplete="new-password" required />
                    <div className="field-hint">Use 8+ characters with a mix of letters and numbers.</div>
                  </div>
                  <div className="field">
                    <label htmlFor="confirmPassword">Confirm password</label>
                    <input type="password" id="confirmPassword" value={signup.confirm} onChange={onSignupChange} name="confirm" placeholder="Re-enter your password" minLength={8} autoComplete="new-password" required />
                  </div>
                  <div className="check-row">
                    <span className="check-option"><input type="checkbox" id="newsletter" name="newsletter" /><label htmlFor="newsletter">Send me deals and updates</label></span>
                  </div>
                  <div className="form-msg" role="alert">{signupError}</div>
                  <button className="auth-submit" type="submit">Create account</button>
                </form>
                <p className="auth-switch">Already have an account? <label htmlFor="auth-tab-login">Log in</label></p>
                <p className="terms-note">By creating an account, you agree to Voltix's Terms &amp; Conditions and Privacy Policy.</p>
              </div>

              <div className="auth-panel" id="panel-login">
                <h1>Log in to Voltix</h1>
                <p className="auth-sub">Enter your details to access your account.</p>
                <form id="login-form" onSubmit={submitLogin}>
                  <div className="field">
                    <label htmlFor="loginEmail">Email address</label>
                    <input type="email" id="loginEmail" value={login.email} onChange={onLoginChange} name="email" placeholder="you@example.com" autoComplete="email" required />
                  </div>
                  <div className="field">
                    <label htmlFor="loginPassword">Password</label>
                    <input type="password" id="loginPassword" value={login.password} onChange={onLoginChange} name="password" placeholder="Enter your password" minLength={8} autoComplete="current-password" required />
                  </div>
                  <div className="check-row">
                    <span className="check-option"><input type="checkbox" id="remember" checked={login.remember} onChange={onLoginChange} name="remember" /><label htmlFor="remember">Remember me</label></span>
                    <a href="#" className="forgot-link" onClick={forgotClicked}>Forgot password?</a>
                  </div>
                  <div className="form-msg" role="alert">{loginError}</div>
                  <button className="auth-submit" type="submit">Log in</button>
                </form>
                <p className="auth-switch">Don't have an account? <label htmlFor="auth-tab-signup">Sign up</label></p>
              </div>
            </div>

            <div className="auth-divider">or continue with</div>
            <div className="social-auth">
              <button type="button" onClick={function () { socialClicked("Google"); }}>Google</button>
              <button type="button" onClick={function () { socialClicked("Apple"); }}>Apple</button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Auth;
