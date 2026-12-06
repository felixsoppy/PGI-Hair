import { useEffect, useState } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { GoogleAuthProvider, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut } from "firebase/auth";
import { onValue, push, ref, remove, set, update } from "firebase/database";
import { deleteObject, getDownloadURL, ref as storageRef, uploadBytes } from "firebase/storage";
import { httpsCallable } from "firebase/functions";
import { auth, database, functions, storage } from "./firebase/firebase";
import logoImage from "./images/logo.jpeg";
import brandImage from "./images/face of the brand.jpeg";

const defaultSettings = {
  phone: "09128004560",
  whatsapp: "https://wa.me/message/WW2QPJNWNOPSB1",
  email: "Victoria2023oyekola@gmail.com",
  instagram: "https://www.instagram.com/Pgi_emporium/",
  facebook: "",
  tiktok: "https://www.tiktok.com/@pgi_emporium",
  snapchat: "",
  about: "Meet the face behind PGI Emporium, a brand dedicated to bringing beauty, confidence and elegance through quality hair products and professional hair services.",
};

function money(value) {
  return `₦${Number(value || 0).toLocaleString("en-NG")}`;
}

function getAuthErrorMessage(error) {
  if (error.code === "auth/invalid-credential") {
    return "The email and password do not match an account. Check both, or use the password reset option below.";
  }
  if (error.code === "auth/operation-not-allowed") {
    return "Email/password sign-in is disabled. Enable it in Firebase Console under Authentication > Sign-in method.";
  }
  if (error.code === "auth/too-many-requests") {
    return "Too many attempts. Wait a while before trying again.";
  }
  return error.message || "Authentication failed. Please try again.";
}

function getGoogleSignInErrorMessage(error) {
  if (error.code === "auth/operation-not-allowed") {
    return "Google sign-in is disabled. Enable Google in Firebase Console under Authentication > Sign-in method.";
  }
  if (error.code === "auth/popup-blocked") {
    return "Your browser blocked the Google sign-in popup. Allow popups and try again.";
  }
  if (error.code === "auth/unauthorized-domain") {
    return "This website domain is not authorized for Google sign-in. Add it in Firebase Authentication settings.";
  }
  return error.message || "Google sign-in failed. Please try again.";
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: "34px", height: "34px", color: "#e75480" }}>
      <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.24.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z" fill="currentColor" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: "34px", height: "34px", color: "#e75480" }}>
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: "34px", height: "34px", color: "#e75480" }}>
      <path d="M19.6 7.3c-1.6-.1-3-.9-3.8-2.2-.5-.8-.8-1.8-.8-2.8h-3.8v14.8a3.3 3.3 0 1 1-3.3-3.3c.4 0 .8.1 1.1.2V10c-.4-.1-.8-.1-1.1-.1a7.1 7.1 0 1 0 7.1 7.1V9.5c1.3.9 2.9 1.4 4.6 1.4z" fill="currentColor" />
    </svg>
  );
}

function EmailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: "34px", height: "34px", color: "#e75480" }}>
      <rect x="2.5" y="4.5" width="19" height="15" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M3.5 6l8.5 7 8.5-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: "34px", height: "34px", color: "currentColor" }}>
      <path d="M20.52 3.48A11.87 11.87 0 0 0 12.05 0C5.49 0 .16 5.33.16 11.89c0 2.1.55 4.15 1.59 5.96L.1 24l6.29-1.65a11.86 11.86 0 0 0 5.65 1.44h.01c6.56 0 11.89-5.33 11.89-11.89 0-3.18-1.24-6.16-3.42-8.42zm-8.47 18.29h-.01a9.82 9.82 0 0 1-5.01-1.37l-.36-.21-3.73.98 1-3.63-.23-.37a9.82 9.82 0 0 1-1.51-5.28c0-5.44 4.42-9.86 9.86-9.86a9.8 9.8 0 0 1 6.98 2.89 9.79 9.79 0 0 1 2.88 6.98c0 5.43-4.43 9.87-9.87 9.87zm5.41-7.39c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47a8.9 8.9 0 0 1-1.64-2.04c-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z" fill="currentColor" />
    </svg>
  );
}

function dataList(snapshot) {
  const value = snapshot.val() || {};
  return Object.keys(value).map((id) => ({ id, ...value[id] }));
}

function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg navbar-light sticky-top shadow-sm" style={{ backgroundColor: "beige", minHeight: "58px", borderBottom: "1px solid rgba(7,29,73,.08)" }}>
      <div className="container" style={{ minHeight: "58px" }}>
        <a className="navbar-brand d-flex align-items-center" href="#home">
          <img src={logoImage} alt="PGI Emporium" style={{ width: "44px", height: "44px", objectFit: "contain" }} />
          <span className="fw-bold ms-2 d-none d-sm-inline" style={{ color: "#071d49" }}>PGI Emporium</span>
        </a>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav ms-auto align-items-lg-center">
            <li className="nav-item"><a className="nav-link fw-semibold mx-1" style={{ color: "#071d49" }} href="#home">Home</a></li>
            <li className="nav-item"><a className="nav-link fw-semibold mx-1" style={{ color: "#071d49" }} href="#shop">Shop</a></li>
            <li className="nav-item"><a className="nav-link fw-semibold mx-1" style={{ color: "#071d49" }} href="#about-brand">About Us</a></li>
            <li className="nav-item"><a className="nav-link fw-semibold mx-1" style={{ color: "#071d49" }} href="#videos">Videos</a></li>
            <li className="nav-item"><a className="nav-link fw-semibold mx-1" style={{ color: "#071d49" }} href="#comments">Customer Comments</a></li>
            <li className="nav-item"><a className="nav-link fw-semibold mx-1" style={{ color: "#071d49" }} href="#contact">Contact Us</a></li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <header id="home" className="d-flex align-items-center text-white" style={{ minHeight: "620px", background: `linear-gradient(90deg, rgba(7,29,73,.94) 0%, rgba(7,29,73,.78) 52%, rgba(29,99,196,.25) 100%), url("${brandImage}") center 28% / cover no-repeat` }}>
      <div className="container">
        <div className="row align-items-center" style={{ minHeight: "620px" }}>
          <div className="col-lg-7">
            <p className="text-uppercase fw-bold mb-3" style={{ color: "#e75480", letterSpacing: "3px" }}>PGI EMPORIUM</p>
            <h1 className="fw-bolder my-4" style={{ maxWidth: "760px", fontSize: "clamp(3.2rem, 8vw, 6.8rem)", lineHeight: ".92", letterSpacing: "-3px" }}>MAKES YOUR SPACE SHINE</h1>
            <p className="fs-5 mb-4" style={{ maxWidth: "680px", lineHeight: 1.8 }}>Discover beauty, elegance and quality with PGI Emporium. Your destination for luxury hairs, virgin hairs, quality blends and professional hair services.</p>
            <div className="d-flex flex-wrap gap-3">
              <button className="btn btn-lg text-white" style={{ backgroundColor: "#e75480", borderColor: "#e75480" }} onClick={() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" })}>Shop Now</button>
              <button className="btn btn-outline-light btn-lg" onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}>Contact Us</button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function FaceOfBrand({ settings }) {
  return (
    <section id="about-brand" className="py-5" style={{ backgroundColor: "beige" }}>
      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-6 order-2 order-lg-1"><img src={brandImage} alt="Face of PGI Emporium" className="w-100 rounded-4 shadow" style={{ maxHeight: "600px", objectFit: "cover" }} /></div>
          <div className="col-lg-6 order-1 order-lg-2">
            <p className="text-uppercase fw-bold" style={{ color: "#e75480", letterSpacing: "3px" }}>ABOUT US</p>
            <h2 className="display-5 fw-bold mb-4" style={{ color: "#071d49" }}>FACE OF THE BRAND</h2>
            <p className="lead text-secondary">{settings.about || defaultSettings.about}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Services() {
  const services = [
    "SALES OF LUXURY HAIRS AND VIRGIN HAIRS",
    "SALES OF HUMAN HAIRS AND PACKET HAIRS",
    "SALES OF QUALITY BLEND HAIRS",
    "WIGGING, STYLING AND REVAMPING",
    "WHOLESALE, DROP-SHIPPING & MENTORSHIP",
  ];
  const icons = ["✦", "♛", "♡", "✂", "◆"];
  return (
    <section id="services" className="py-5" style={{ backgroundColor: "#071d49" }}>
      <div className="container">
        <div className="text-center mb-5"><p className="text-uppercase fw-bold" style={{ color: "#e75480", letterSpacing: "3px" }}>WHAT WE OFFER</p><h2 className="display-5 fw-bold text-white">OUR SERVICES</h2></div>
        <div className="row g-4">
          {services.map((service, index) => (
            <div className="col-md-6 col-lg-4" key={service}>
              <article className="h-100 bg-white rounded-4 p-4 text-center shadow-sm" style={{ border: "1px solid rgba(7,29,73,.08)" }}><span className="d-block mb-3 fs-1" style={{ color: "#e75480" }}>{icons[index]}</span><h3 className="h6 fw-bold lh-base" style={{ color: "#071d49" }}>{service}</h3></article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TrackingPixels({ pixels }) {
  useEffect(() => {
    if (!pixels) return;
    if (pixels.meta?.enabled && pixels.meta?.id && !window.fbq) {
      const metaId = pixels.meta.id;
      const script = document.createElement("script");
      script.innerHTML = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaId}');fbq('track','PageView');`;
      document.head.appendChild(script);
    }
  }, [pixels]);
  return null;
}

function ProductModal({ product, onClose, settings }) {
  if (!product) return null;
  const discount = product.oldPrice > product.price
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;
  const whatsappUrl = `${settings.whatsapp || defaultSettings.whatsapp}?text=${encodeURIComponent(`Hello PGI Emporium, I am interested in ${product.name}. Price: ${money(product.price)}`)}`;
  return (
    <div className="modal fade show d-block" role="dialog" style={{ backgroundColor: "rgba(7,29,73,.75)" }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header border-0"><button className="btn-close" onClick={onClose}></button></div>
          <div className="modal-body pt-0">
            <div className="row g-4">
              <div className="col-md-6"><img src={product.imageUrl} alt={product.name} className="w-100 rounded-3" style={{ maxHeight: "460px", objectFit: "cover" }} /></div>
              <div className="col-md-6">
                {discount > 0 && <span className="badge mb-2" style={{ backgroundColor: "#e75480" }}>-{discount}%</span>}
                <h2>{product.name}</h2>
                <p className="fs-4 fw-bold" style={{ color: "#e75480" }}>{money(product.price)}</p>
                {product.oldPrice > 0 && <p className="text-decoration-line-through text-secondary">{money(product.oldPrice)}</p>}
                <p>{product.description}</p>
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className="btn btn-success w-100">Order on WhatsApp</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Shop({ settings }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  useEffect(() => onValue(ref(database, "products"), (snapshot) => setProducts(dataList(snapshot))), []);

  const filtered = products.filter((item) =>
    `${item.name} ${item.description}`.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <section id="shop" className="py-5" style={{ background: "linear-gradient(135deg, #f8fbff, #fff1f5)" }}>
      <div className="container">
        <div className="text-center mb-4"><p className="text-uppercase fw-bold" style={{ color: "#e75480", letterSpacing: "3px" }}>PREMIUM HAIR COLLECTION</p><h2 className="display-5 fw-bold" style={{ color: "#071d49" }}>FEATURED HAIR PRODUCTS</h2></div>
        <div className="row justify-content-center mb-4">
          <div className="col-md-7"><input className="form-control form-control-lg rounded-pill px-4" style={{ border: "2px solid #e3e8f1" }} placeholder="Search hair products..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>
        </div>
        {filtered.length === 0 ? (
          <p className="text-center text-secondary">No products found.</p>
        ) : (
          <div className="row g-4">
            {filtered.map((product) => {
              const discount = product.oldPrice > product.price ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
              const orderUrl = `${settings.whatsapp || defaultSettings.whatsapp}?text=${encodeURIComponent(`Hello PGI Emporium, I am interested in ${product.name}. Price: ${money(product.price)}`)}`;
              return (
                <div className="col-sm-6 col-lg-4" key={product.id}>
                  <article className="h-100 bg-white rounded-4 overflow-hidden shadow border">
                    <div className="position-relative overflow-hidden" style={{ height: "300px" }}>{discount > 0 && <span className="position-absolute top-0 end-0 m-3 rounded-pill px-3 py-2 fw-bold text-white" style={{ backgroundColor: "#e75480", zIndex: 1 }}>-{discount}%</span>}<img src={product.imageUrl} alt={product.name} className="w-100 h-100" style={{ objectFit: "cover" }} /></div>
                    <div className="p-4">
                      <h3 className="h5 fw-bold" style={{ color: "#071d49" }}>{product.name}</h3>
                      <p className="fs-5 fw-bold mb-1" style={{ color: "#e75480" }}>{money(product.price)}</p>
                      {product.oldPrice > 0 && <p className="text-secondary text-decoration-line-through">{money(product.oldPrice)}</p>}
                      <p className="text-secondary" style={{ minHeight: "48px" }}>{product.description}</p>
                      <button className="btn w-100 mb-2" style={{ color: "#071d49", borderColor: "#071d49" }} onClick={() => setSelected(product)}>View Details</button>
                      <a href={orderUrl} target="_blank" rel="noreferrer" className="btn btn-success w-100">WhatsApp Order</a>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        )}
        <ProductModal product={selected} onClose={() => setSelected(null)} settings={settings} />
      </div>
    </section>
  );
}

function Videos() {
  const [videos, setVideos] = useState([]);
  useEffect(() => onValue(ref(database, "videos"), (snapshot) => setVideos(dataList(snapshot))), []);
  if (videos.length === 0) return null;
  return (
    <section id="videos" className="py-5 bg-white">
      <div className="container">
        <div className="text-center mb-5"><p className="text-uppercase fw-bold" style={{ color: "#e75480", letterSpacing: "3px" }}>WATCH & DISCOVER</p><h2 className="display-5 fw-bold" style={{ color: "#071d49" }}>PGI EMPORIUM VIDEOS</h2></div>
        <div className="row g-4">
          {videos.map((video) => (
            <div className="col-md-6" key={video.id}>
              <article className="bg-white rounded-4 overflow-hidden shadow"><video controls src={video.videoUrl} className="w-100" style={{ maxHeight: "420px", backgroundColor: "#000" }}></video><div className="p-4"><h3 className="h5 fw-bold" style={{ color: "#071d49" }}>{video.title}</h3><p className="mb-0 text-secondary">{video.description}</p></div></article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Comments() {
  const [comments, setComments] = useState([]);
  const [message, setMessage] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [expandedReplies, setExpandedReplies] = useState({});
  const [user, setUser] = useState(auth.currentUser);
  const [authError, setAuthError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  useEffect(() => onValue(ref(database, "comments"), (snapshot) => setComments(dataList(snapshot))), []);
  useEffect(() => onAuthStateChanged(auth, setUser), []);

  function isGmailAccount(account) {
    return Boolean(
      account?.email
      && account.emailVerified
      && account.email.toLowerCase().endsWith("@gmail.com")
      && account.providerData.some((provider) => provider.providerId === "google.com")
    );
  }

  async function signInWithGoogle() {
    setAuthError("");
    setAuthLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const credential = await signInWithPopup(auth, provider);
      if (!isGmailAccount(credential.user)) {
        await signOut(auth);
        setAuthError("Please sign in with a verified Gmail account.");
      }
    } catch (error) {
      setAuthError(getGoogleSignInErrorMessage(error));
    } finally {
      setAuthLoading(false);
    }
  }

  async function signOutFromComments() {
    setAuthError("");
    try {
      await signOut(auth);
      setReplyingTo(null);
    } catch (error) {
      setAuthError(error.message || "Could not sign out. Please try again.");
    }
  }

  async function submitComment(event) {
    event.preventDefault();
    setSubmitError("");
    if (!isGmailAccount(user)) {
      setSubmitError("Sign in with a verified Gmail account before commenting.");
      return;
    }
    if (!message.trim()) return;
    try {
      await push(ref(database, "comments"), {
        uid: user.uid,
        name: user.displayName || user.email.split("@")[0],
        email: user.email,
        photoURL: user.photoURL || "",
        message: message.trim(),
        createdAt: new Date().toISOString(),
        replies: {},
      });
      setMessage("");
    } catch (error) {
      setSubmitError(error.message || "Could not submit your comment. Please try again.");
    }
  }

  async function submitReply(commentId) {
    setSubmitError("");
    if (!isGmailAccount(user)) {
      setSubmitError("Sign in with a verified Gmail account before replying.");
      return;
    }
    if (!replyMessage.trim()) return;
    try {
      await push(ref(database, `comments/${commentId}/replies`), {
        uid: user.uid,
        name: user.displayName || user.email.split("@")[0],
        email: user.email,
        photoURL: user.photoURL || "",
        message: replyMessage.trim(),
        createdAt: new Date().toISOString(),
      });
      setReplyingTo(null);
      setReplyMessage("");
    } catch (error) {
      setSubmitError(error.message || "Could not submit your reply. Please try again.");
    }
  }

  return (
    <section id="comments" className="py-5" style={{ backgroundColor: "beige" }}>
      <div className="container">
        <div className="text-center mb-4">
          <p className="small fw-bold text-uppercase mb-2" style={{ color: "#e75480", letterSpacing: "3px" }}>Your experience</p>
          <h2 className="fw-bold text-uppercase mb-0" style={{ color: "#071d49" }}>Customer Comments</h2>
        </div>
        <div className="row g-4">
          <div className="col-12">
            <div className="bg-white rounded-4 p-4 shadow">
              <h3 className="h4 mb-3" style={{ color: "#071d49" }}>Leave a Comment</h3>
              {authError && <div className="alert alert-danger">{authError}</div>}
              {submitError && <div className="alert alert-danger">{submitError}</div>}
              {isGmailAccount(user) ? (
                <>
                  <div className="d-flex align-items-center gap-3 mb-3">
                    {user.photoURL && <img src={user.photoURL} alt="" className="rounded-circle" style={{ width: "44px", height: "44px", objectFit: "cover" }} />}
                    <div className="flex-grow-1">
                      <strong>{user.displayName || user.email}</strong>
                      <div className="small text-secondary">{user.email}</div>
                    </div>
                    <button className="btn btn-sm btn-outline-secondary" type="button" onClick={signOutFromComments}>Sign out</button>
                  </div>
                  <form onSubmit={submitComment}>
                    <textarea className="form-control mb-3" rows="4" placeholder="Write your comment" value={message} onChange={(event) => setMessage(event.target.value)} required></textarea>
                    <button className="btn w-100 text-white" style={{ backgroundColor: "#e75480", borderColor: "#e75480" }}>Submit Comment</button>
                  </form>
                </>
              ) : (
                <div>
                  <textarea
                    className="form-control mb-3"
                    rows="4"
                    placeholder="Write your comment"
                    value={message}
                    readOnly
                    onFocus={() => setAuthError("Please sign in with your Gmail account before commenting.")}
                  ></textarea>
                  <button className="btn btn-dark d-inline-flex align-items-center gap-2" type="button" onClick={signInWithGoogle} disabled={authLoading}>
                    <svg aria-hidden="true" viewBox="0 0 48 48" width="20" height="20">
                      <path fill="#4285F4" d="M43.6 20.5H42V20H24v8h11.3A12 12 0 1 1 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 5.9 29.3 4 24 4a20 20 0 1 0 20 20c0-1.2-.1-2.3-.4-3.5Z" />
                      <path fill="#34A853" d="M6.3 14.7 13 19.5A12 12 0 0 1 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 5.9 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7Z" />
                      <path fill="#FBBC05" d="M4 24c0 3.5.9 6.8 2.5 9.7l7-5.4A12 12 0 0 1 13 19.5l-6.7-4.8A19.9 19.9 0 0 0 4 24Z" />
                      <path fill="#EA4335" d="M24 44c5.4 0 10-1.8 13.4-4.9l-7.2-5.6c-1.9 1.3-4.1 2-6.2 2-4.9 0-9.1-3.1-10.7-7.2l-7 5.4C9.7 40 16.4 44 24 44Z" />
                    </svg>
                    {authLoading ? "Signing in..." : "Continue with Google"}
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="col-12 overflow-auto" style={{ maxHeight: "320px", paddingRight: "6px" }}>
            {comments.length === 0 && <p className="text-secondary">Be the first to leave a comment.</p>}
            {[...comments].reverse().map((comment) => {
              const replies = Object.entries(comment.replies || {});
              const orderedReplies = [...replies].sort(
                ([, first], [, second]) => Number(Boolean(second.isAdmin)) - Number(Boolean(first.isAdmin))
              );
              const visibleReplies = expandedReplies[comment.id] ? orderedReplies : orderedReplies.slice(0, 1);
              return (
                <article
                  className="bg-white rounded-3 p-3 mb-3 border-start border-4 shadow-sm"
                  style={{ borderLeftColor: "#e75480" }}
                  key={comment.id}
                >
                  <div className="d-flex align-items-center gap-2">
                    {comment.photoURL && <img src={comment.photoURL} alt="" className="rounded-circle" style={{ width: "40px", height: "40px", objectFit: "cover" }} />}
                    <div>
                      <h4 className="h6 fw-bold mb-0" style={{ color: "#071d49" }}>{comment.name}</h4>
                      {comment.email && <small className="text-secondary">{comment.email}</small>}
                    </div>
                  </div>
                  <small className="d-block text-secondary mt-1">{new Date(comment.createdAt).toLocaleString()}</small>
                  <p className="mt-2 mb-2">{comment.message}</p>
                  <button className="btn btn-link p-0" style={{ color: "#071d49" }} onClick={() => isGmailAccount(user) ? setReplyingTo(replyingTo === comment.id ? null : comment.id) : signInWithGoogle()}>
                    {isGmailAccount(user) ? "Reply" : "Sign in to reply"}
                  </button>
                  {replyingTo === comment.id && isGmailAccount(user) && (
                    <form className="mt-3" onSubmit={(event) => { event.preventDefault(); submitReply(comment.id); }}>
                      <textarea className="form-control mb-2" rows="3" placeholder="Write your reply" value={replyMessage} onChange={(event) => setReplyMessage(event.target.value)}></textarea>
                      <button className="btn btn-sm text-white" style={{ backgroundColor: "#071d49" }} type="submit">Post Reply</button>
                    </form>
                  )}
                  {visibleReplies.map(([replyId, reply]) => (
                    <div className="mt-2 ms-3 p-3 border-start border-3 rounded-end" style={{ backgroundColor: "#f7f9fc", borderColor: "#ccd9eb" }} key={replyId}>
                      <div className="d-flex align-items-center gap-2">
                        {reply.photoURL && <img src={reply.photoURL} alt="" className="rounded-circle" style={{ width: "32px", height: "32px", objectFit: "cover" }} />}
                        <div>
                          <h5 className="h6 fw-bold mb-0" style={{ color: "#071d49" }}>{reply.name}</h5>
                          {reply.email && <small className="text-secondary">{reply.email}</small>}
                        </div>
                      </div>
                      <small className="d-block text-secondary mt-1">{new Date(reply.createdAt).toLocaleString()}</small>
                      <p className="mb-0 mt-1">{reply.message}</p>
                    </div>
                  ))}
                  {replies.length > 1 && (
                    <button
                      className="btn btn-link p-0 mt-2"
                      style={{ color: "#071d49" }}
                      onClick={() => setExpandedReplies((expanded) => ({ ...expanded, [comment.id]: !expanded[comment.id] }))}
                    >
                      {expandedReplies[comment.id] ? "Show fewer replies" : `View other replies (${replies.length - 1})`}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact({ settings }) {
  return (
    <section id="contact" className="py-5" style={{ backgroundColor: "#071d49" }}>
      <div className="container">
        <div className="text-center mb-5"><p className="text-uppercase fw-bold" style={{ color: "#e75480", letterSpacing: "3px" }}>CONNECT WITH US</p><h2 className="display-5 fw-bold text-white">GET IN TOUCH WITH PGI EMPORIUM</h2></div>
        <div className="row g-2 justify-content-center">
          <div className="col-4"><a className="d-flex flex-column align-items-center justify-content-center text-center text-decoration-none p-2 h-100 text-white" style={{ minHeight: "180px" }} href={`tel:${settings.phone || defaultSettings.phone}`}><PhoneIcon /><small className="mt-2 text-white-50">Phone Number</small><strong className="small mt-1">{settings.phone || defaultSettings.phone}</strong></a></div>
          <div className="col-4"><a className="d-flex flex-column align-items-center justify-content-center text-center text-decoration-none p-2 h-100 text-white" style={{ minHeight: "180px" }} href={settings.instagram || defaultSettings.instagram} target="_blank" rel="noreferrer"><InstagramIcon /><small className="mt-2 text-white-50">Instagram</small><strong className="small mt-1">Pgi_emporium</strong></a></div>
          <div className="col-4"><a className="d-flex flex-column align-items-center justify-content-center text-center text-decoration-none p-2 h-100 text-white" style={{ minHeight: "180px" }} href={settings.tiktok || defaultSettings.tiktok} target="_blank" rel="noreferrer"><TikTokIcon /><small className="mt-2 text-white-50">TikTok</small><strong className="small mt-1">@pgi_emporium</strong></a></div>
        </div>
        <div className="row g-2 justify-content-center mt-2">
          <div className="col-4"><a className="d-flex flex-column align-items-center justify-content-center text-center text-decoration-none p-2 h-100 text-white" style={{ minHeight: "180px" }} href={settings.whatsapp || defaultSettings.whatsapp} target="_blank" rel="noreferrer"><WhatsAppIcon /><small className="mt-2 text-white-50">WhatsApp</small><strong className="small mt-1">Chat with us</strong></a></div>
          <div className="col-4"><a className="d-flex flex-column align-items-center justify-content-center text-center text-decoration-none p-2 h-100 text-white" style={{ minHeight: "180px" }} href={`mailto:${settings.email || defaultSettings.email}`}><EmailIcon /><small className="mt-2 text-white-50">Email</small><strong className="small mt-1 text-break">{settings.email || defaultSettings.email}</strong></a></div>

        </div>
      </div>
    </section>
  );
}

function Footer({ settings }) {
  return (
    <footer className="text-white" style={{ backgroundColor: "#050f29", padding: "65px 0 20px" }}>
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4"><img src={logoImage} alt="PGI Emporium" className="rounded-3 mb-3" style={{ width: "90px", height: "90px", objectFit: "contain", backgroundColor: "#fff" }} /><h3 className="h5" style={{ color: "#e75480" }}>MAKES YOUR SPACE SHINE</h3><p>Luxury hair, beauty and confidence.</p></div>
          <div className="col-6 col-lg-2"><h4 className="h6 mb-3">Quick Links</h4><a className="d-block text-decoration-none mb-2" style={{ color: "#cbd5e1" }} href="#home">Home</a><a className="d-block text-decoration-none mb-2" style={{ color: "#cbd5e1" }} href="#shop">Shop</a><a className="d-block text-decoration-none mb-2" style={{ color: "#cbd5e1" }} href="#about-brand">About Us</a><a className="d-block text-decoration-none mb-2" style={{ color: "#cbd5e1" }} href="#comments">Comments</a></div>
          <div className="col-6 col-lg-3"><h4 className="h6 mb-3">Our Services</h4><p>Luxury & Virgin Hair<br />Wigs & Styling<br />Wholesale & Mentorship</p></div>
          <div className="col-lg-3"><h4 className="h6 mb-3">Contact</h4><a className="d-block text-decoration-none mb-2" style={{ color: "#cbd5e1" }} href={`tel:${settings.phone || defaultSettings.phone}`}>{settings.phone || defaultSettings.phone}</a><a className="d-block text-decoration-none mb-2" style={{ color: "#cbd5e1" }} href={settings.instagram || defaultSettings.instagram} target="_blank" rel="noreferrer">Instagram</a><a className="d-block text-decoration-none mb-2" style={{ color: "#cbd5e1" }} href={settings.tiktok || defaultSettings.tiktok} target="_blank" rel="noreferrer">TikTok @pgi_emporium</a><a className="d-block text-decoration-none mb-2" style={{ color: "#cbd5e1" }} href={`mailto:${settings.email || defaultSettings.email}`}>{settings.email || defaultSettings.email}</a><a className="d-block text-decoration-none mb-2" style={{ color: "#cbd5e1" }} href={settings.whatsapp || defaultSettings.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a></div>
        </div>
        <div className="border-top mt-4 pt-3 text-center" style={{ borderColor: "rgba(255,255,255,.12)", color: "#94a3b8" }}>© {new Date().getFullYear()} PGI Emporium. All rights reserved.</div>
      </div>
    </footer>
  );
}

function FloatingWhatsApp({ settings }) {
  return (
    <a
      className="position-fixed d-flex align-items-center justify-content-center rounded-circle text-white"
      style={{ right: "22px", bottom: "22px", zIndex: 1050, width: "58px", height: "58px", backgroundColor: "#25d366", boxShadow: "0 10px 28px rgba(37,211,102,.38)" }}
      href={settings.whatsapp || defaultSettings.whatsapp}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with PGI Emporium on WhatsApp"
      title="Chat on WhatsApp"
    >
      <WhatsAppIcon />
    </a>
  );
}

function Home() {
  const [settings, setSettings] = useState(defaultSettings);
  const [pixels, setPixels] = useState({});
  useEffect(() => onValue(ref(database, "settings"), (snapshot) => setSettings({ ...defaultSettings, ...(snapshot.val() || {}) })), []);
  useEffect(() => onValue(ref(database, "pixels"), (snapshot) => setPixels(snapshot.val() || {})), []);
  return (
    <>
      <Navbar /><Hero /><FaceOfBrand settings={settings} /><Services /><Shop settings={settings} /><Videos /><Contact settings={settings} /><Comments /><Footer settings={settings} /><FloatingWhatsApp settings={settings} /><TrackingPixels pixels={pixels} />
    </>
  );
}

// function AdminLogin() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [notice, setNotice] = useState("");
//   async function handleLogin(event) {
//     event.preventDefault();
//     setError("");
//     setNotice("");
//     try { await signInWithEmailAndPassword(auth, email, password); }
//     catch (loginError) { setError(getAuthErrorMessage(loginError)); }
//   }
//   async function resetPassword() {
//     setError("");
//     setNotice("");
//     if (!email.trim()) {
//       setError("Enter your admin email first, then request a password reset.");
//       return;
//     }
//     try {
//       await sendPasswordResetEmail(auth, email.trim());
//       setNotice("If an account exists for this email, Firebase has sent a password reset link.");
//     } catch (resetError) {
//       setError(getAuthErrorMessage(resetError));
//     }
//   }
//   return (
//     <div className="min-vh-100 d-grid place-items-center p-3" style={{ background: "linear-gradient(135deg, #071d49, #1d63c4)" }}>
//       <form className="w-100 bg-white rounded-4 p-4 shadow text-center" style={{ maxWidth: "420px" }} onSubmit={handleLogin}>
//         <img src={logoImage} alt="PGI Emporium" className="mb-2" style={{ width: "100px", height: "100px", objectFit: "contain" }} />
//         <h1 className="h2 mb-4" style={{ color: "#071d49" }}>Admin Login</h1>
//         {error && <div className="alert alert-danger">{error}</div>}
//         <input type="email" className="form-control mb-3" placeholder="Admin email" value={email} onChange={(event) => setEmail(event.target.value)} required />
//         <input type="password" className="form-control mb-3" placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} required />
//         {notice && <div className="alert alert-info">{notice}</div>}
//         <button className="btn w-100 text-white" style={{ backgroundColor: "#071d49" }}>Login</button>
//         <button type="button" className="btn btn-link mt-2" onClick={resetPassword}>Forgot password?</button>
//         <Link to="/admin/signup" className="d-block fw-semibold mt-3">First-time admin? Sign up here</Link>
//         <a href="/" className="d-block text-center mt-3">Back to website</a>
//       </form>
//     </div>
//   );
// }


 

 

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();

  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/admin", { replace: true });
    } catch (loginError) {
      setError(getAuthErrorMessage(loginError));
    }
  }

  async function resetPassword() {
    setError("");
    setNotice("");
    if (!email.trim()) {
      setError("Enter your admin email first, then request a password reset.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setNotice("If an account exists for this email, Firebase has sent a password reset link.");
    } catch (resetError) {
      setError(getAuthErrorMessage(resetError));
    }
  }

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ background: "linear-gradient(135deg, #071d49, #1d63c4)" }}>
      <form className="w-100 bg-white rounded-4 p-4 shadow text-center" style={{ maxWidth: "420px" }} onSubmit={handleLogin}>
        <img src={logoImage} alt="PGI Emporium" className="mb-2" style={{ width: "100px", height: "100px", objectFit: "contain" }} />
        <h1 className="h2 mb-4" style={{ color: "#071d49" }}>Admin Login</h1>
        {error && <div className="alert alert-danger">{error}</div>}
        <input type="email" className="form-control mb-3" placeholder="Admin email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <input type="password" className="form-control mb-3" placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        {notice && <div className="alert alert-info">{notice}</div>}
        <button className="btn w-100 text-white" style={{ backgroundColor: "#071d49" }}>Login</button>
        <button type="button" className="btn btn-link mt-2" onClick={resetPassword}>Forgot password?</button>
        <a href="/" className="d-block text-center mt-3">Back to website</a>
      </form>
    </div>
  );
}

function ManageProducts() {
  const empty = { name: "", price: "", oldPrice: "", description: "" };
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [editing, setEditing] = useState(null);
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => onValue(ref(database, "products"), (snapshot) => setProducts(dataList(snapshot))), []);

  async function saveProduct(event) {
    event.preventDefault();
    if (!form.name.trim() || Number(form.price) <= 0 || !form.description.trim()) { setMessage("Please complete all required product fields."); return; }
    if (!editing && !file) { setMessage("Please select a product image."); return; }
    if (file && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setMessage("Use a JPG, PNG or WebP image."); return; }
    if (file && file.size > 5 * 1024 * 1024) { setMessage("Image must be 5 MB or smaller."); return; }
    setLoading(true); setMessage("");
    try {
      let imageUrl = editing?.imageUrl;
      let imagePath = editing?.imagePath;
      if (file) {
        const path = `products/${Date.now()}-${file.name}`;
        await uploadBytes(storageRef(storage, path), file);
        imageUrl = await getDownloadURL(storageRef(storage, path));
        imagePath = path;
      }
      const product = { name: form.name.trim(), price: Number(form.price), oldPrice: Number(form.oldPrice || 0), description: form.description.trim(), imageUrl, imagePath, updatedAt: new Date().toISOString() };
      if (editing) await update(ref(database, `products/${editing.id}`), product);
      else await push(ref(database, "products"), { ...product, createdAt: new Date().toISOString() });
      setForm(empty); setFile(null); setEditing(null); setMessage(editing ? "Product updated successfully." : "Product uploaded successfully.");
      document.getElementById("productFile").value = "";
    } catch (error) { setMessage(error.message); }
    setLoading(false);
  }

  function editProduct(product) {
    setEditing(product); setForm({ name: product.name, price: product.price, oldPrice: product.oldPrice || "", description: product.description }); setFile(null); setMessage("");
  }

  async function deleteProduct(product) {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    try {
      await remove(ref(database, `products/${product.id}`));
      if (product.imagePath) await deleteObject(storageRef(storage, product.imagePath));
      setMessage("Product deleted successfully.");
    } catch (error) { setMessage(error.message); }
  }

  return (
    <div>
      <h2>Manage Products</h2>
      {message && <div className="alert alert-info">{message}</div>}
      <form className="bg-white rounded-4 p-4 shadow" onSubmit={saveProduct}>
        <div className="row g-3">
          <div className="col-md-6"><label className="form-label">Hair image</label><input id="productFile" type="file" accept="image/jpeg,image/png,image/webp" className="form-control" onChange={(event) => setFile(event.target.files[0] || null)} /></div>
          <div className="col-md-6"><label className="form-label">Hair name</label><input className="form-control" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></div>
          <div className="col-md-6"><label className="form-label">New price</label><input type="number" min="1" className="form-control" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} /></div>
          <div className="col-md-6"><label className="form-label">Old price</label><input type="number" min="0" className="form-control" value={form.oldPrice} onChange={(event) => setForm({ ...form, oldPrice: event.target.value })} /></div>
          <div className="col-12"><label className="form-label">Description</label><textarea className="form-control" rows="4" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })}></textarea></div>
          <div className="col-12 d-flex gap-2"><button disabled={loading} className="btn text-white" style={{ backgroundColor: "#e75480" }}>{loading ? "Saving..." : editing ? "Update Product" : "Upload Product"}</button>{editing && <button type="button" className="btn btn-secondary" onClick={() => { setEditing(null); setForm(empty); setFile(null); }}>Cancel</button>}</div>
        </div>
      </form>
      <div className="d-grid gap-3 mt-4">
        {products.map((product) => <article className="row align-items-center g-3 bg-white rounded-3 p-3 shadow-sm" key={product.id}><div className="col-auto"><img src={product.imageUrl} alt="" className="rounded-2" style={{ width: "80px", height: "80px", objectFit: "cover" }} /></div><div className="col"><h3 className="h6 mb-1" style={{ color: "#071d49" }}>{product.name}</h3><strong>{money(product.price)}</strong></div><div className="col-6 col-md-auto"><button className="btn btn-sm w-100" style={{ color: "#071d49", borderColor: "#071d49" }} onClick={() => editProduct(product)}>Edit</button></div><div className="col-6 col-md-auto"><button className="btn btn-danger btn-sm w-100" onClick={() => deleteProduct(product)}>Delete</button></div></article>)}
      </div>
    </div>
  );
}

function ManageVideos() {
  const [videos, setVideos] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => onValue(ref(database, "videos"), (snapshot) => setVideos(dataList(snapshot))), []);

  async function saveVideo(event) {
    event.preventDefault();
    if (!title.trim() || !description.trim()) { setMessage("Enter a title and description."); return; }
    if (!editing && !file) { setMessage("Please select a video file."); return; }
    if (file && file.type !== "video/mp4" && !file.type.startsWith("video/")) { setMessage("Please select a valid video file."); return; }
    if (file && file.size > 100 * 1024 * 1024) { setMessage("Video must be 100 MB or smaller."); return; }
    setLoading(true); setMessage("");
    try {
      let videoUrl = editing?.videoUrl;
      let videoPath = editing?.videoPath;
      if (file) {
        const path = `videos/${Date.now()}-${file.name}`;
        await uploadBytes(storageRef(storage, path), file);
        videoUrl = await getDownloadURL(storageRef(storage, path));
        videoPath = path;
      }
      const value = { title: title.trim(), description: description.trim(), videoUrl, videoPath, updatedAt: new Date().toISOString() };
      if (editing) await update(ref(database, `videos/${editing.id}`), value);
      else await push(ref(database, "videos"), { ...value, createdAt: new Date().toISOString() });
      setTitle(""); setDescription(""); setFile(null); setEditing(null); setMessage("Video saved successfully.");
    } catch (error) { setMessage(error.message); }
    setLoading(false);
  }
  async function deleteVideo(video) {
    if (!window.confirm(`Delete ${video.title}?`)) return;
    await remove(ref(database, `videos/${video.id}`));
    if (video.videoPath) await deleteObject(storageRef(storage, video.videoPath));
    setMessage("Video deleted successfully.");
  }
  return (
    <div><h2>Manage Videos</h2>{message && <div className="alert alert-info">{message}</div>}
      <form className="bg-white rounded-4 p-4 shadow mb-4" onSubmit={saveVideo}>
        <div className="mb-3"><label className="form-label">Video file</label><input type="file" accept="video/*" className="form-control" onChange={(event) => setFile(event.target.files[0] || null)} /></div>
        <input className="form-control mb-3" placeholder="Video title" value={title} onChange={(event) => setTitle(event.target.value)} />
        <textarea className="form-control mb-3" rows="3" placeholder="Video description" value={description} onChange={(event) => setDescription(event.target.value)}></textarea>
        <button disabled={loading} className="btn text-white" style={{ backgroundColor: "#e75480" }}>{loading ? "Saving..." : editing ? "Update Video" : "Upload Video"}</button>
        {editing && <button type="button" className="btn btn-secondary ms-2" onClick={() => { setEditing(null); setTitle(""); setDescription(""); setFile(null); }}>Cancel</button>}
      </form>
      <div className="d-grid gap-3">{videos.map((video) => <article className="row align-items-center g-3 bg-white rounded-3 p-3 shadow-sm" key={video.id}><div className="col"><h3 className="h6" style={{ color: "#071d49" }}>{video.title}</h3><p className="mb-0">{video.description}</p></div><div className="col-6 col-md-auto"><button className="btn btn-sm w-100" style={{ color: "#071d49", borderColor: "#071d49" }} onClick={() => { setEditing(video); setTitle(video.title); setDescription(video.description); }}>Edit</button></div><div className="col-6 col-md-auto"><button className="btn btn-danger btn-sm w-100" onClick={() => deleteVideo(video)}>Delete</button></div></article>)}</div>
    </div>
  );
}

function ManageComments() {
  const [comments, setComments] = useState([]);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyMessage, setReplyMessage] = useState("");
  useEffect(() => onValue(ref(database, "comments"), (snapshot) => setComments(dataList(snapshot))), []);
  async function deleteComment(id) { if (window.confirm("Delete this comment and all replies?")) await remove(ref(database, `comments/${id}`)); }
  async function deleteReply(commentId, replyId) { if (window.confirm("Delete this reply?")) await remove(ref(database, `comments/${commentId}/replies/${replyId}`)); }
  async function submitAdminReply(commentId) {
    if (!replyMessage.trim()) return;
    await push(ref(database, `comments/${commentId}/replies`), {
      name: "PGI",
      message: replyMessage.trim(),
      createdAt: new Date().toISOString(),
      isAdmin: true,
    });
    setReplyingTo(null);
    setReplyMessage("");
  }
  return (
    <div>
      <h2>Manage Comments</h2>
      {comments.map((comment) => (
        <article className="bg-white rounded-4 p-4 shadow mb-3" key={comment.id}>
          <div className="d-flex align-items-center gap-2 mb-2">
            {comment.photoURL && <img src={comment.photoURL} alt="" className="rounded-circle" style={{ width: "40px", height: "40px", objectFit: "cover" }} />}
            <div>
              <h3 className="h5 mb-0">{comment.name}</h3>
              {comment.email && <small className="text-secondary">{comment.email}</small>}
            </div>
          </div>
          <p>{comment.message}</p>
          <button className="btn btn-danger btn-sm" onClick={() => deleteComment(comment.id)}>Delete Comment</button>
          <button
            className="btn btn-sm ms-2"
            style={{ color: "#071d49", borderColor: "#071d49" }}
            onClick={() => {
              setReplyingTo(replyingTo === comment.id ? null : comment.id);
              setReplyMessage("");
            }}
          >
            Reply as PGI
          </button>
          {replyingTo === comment.id && (
            <form
              className="mt-3"
              onSubmit={(event) => {
                event.preventDefault();
                submitAdminReply(comment.id);
              }}
            >
              <textarea
                className="form-control mb-2"
                rows="3"
                placeholder="Write a reply as PGI"
                value={replyMessage}
                onChange={(event) => setReplyMessage(event.target.value)}
                required
              ></textarea>
              <button className="btn btn-sm text-white" style={{ backgroundColor: "#071d49" }} type="submit">Post Reply</button>
            </form>
          )}
          {comment.replies && Object.keys(comment.replies).map((id) => (
            <div className="mt-3 ms-3 p-3 border-start border-3 rounded-end" style={{ backgroundColor: "#f7f9fc", borderColor: "#ccd9eb" }} key={id}>
              <strong>{comment.replies[id].name}</strong>
              {comment.replies[id].email && <small className="d-block text-secondary">{comment.replies[id].email}</small>}
              <p>{comment.replies[id].message}</p>
              <button className="btn btn-danger btn-sm" onClick={() => deleteReply(comment.id, id)}>Delete Reply</button>
            </div>
          ))}
        </article>
      ))}
    </div>
  );
}

function ManagePixels() {
  const [pixels, setPixels] = useState({ meta: { id: "", enabled: false }, tiktok: { id: "", enabled: false }, snapchat: { id: "", enabled: false } });
  const [message, setMessage] = useState("");
  useEffect(() => onValue(ref(database, "pixels"), (snapshot) => { if (snapshot.val()) setPixels(snapshot.val()); }), []);
  function change(platform, field, value) { setPixels({ ...pixels, [platform]: { ...pixels[platform], [field]: value } }); }
  async function save(platform) { await set(ref(database, `pixels/${platform}`), pixels[platform]); setMessage(`${platform} pixel settings saved.`); }
  function pixelField(label, platform) {
    return <div className="bg-white rounded-4 p-4 shadow h-100"><h3 className="h5" style={{ color: "#071d49" }}>{label}</h3><input className="form-control mb-3" placeholder="Pixel ID" value={pixels[platform]?.id || ""} onChange={(event) => change(platform, "id", event.target.value)} /><div className="form-check mb-3"><input className="form-check-input" type="checkbox" checked={Boolean(pixels[platform]?.enabled)} onChange={(event) => change(platform, "enabled", event.target.checked)} /><label className="form-check-label">Enable tracking</label></div><button className="btn text-white" style={{ backgroundColor: "#e75480" }} onClick={() => save(platform)}>Save / Update</button></div>;
  }
  return <div><h2>Tracking Pixels</h2>{message && <div className="alert alert-info">{message}</div>}<div className="row g-4"><div className="col-lg-4">{pixelField("Facebook / Meta", "meta")}</div><div className="col-lg-4">{pixelField("TikTok", "tiktok")}</div><div className="col-lg-4">{pixelField("Snapchat", "snapchat")}</div></div></div>;
}

function WebsiteSettings() {
  const [form, setForm] = useState(defaultSettings);
  const [message, setMessage] = useState("");
  useEffect(() => onValue(ref(database, "settings"), (snapshot) => setForm({ ...defaultSettings, ...(snapshot.val() || {}) })), []);
  async function save(event) { event.preventDefault(); await set(ref(database, "settings"), form); setMessage("Website settings saved successfully."); }
  function field(label, key, type = "text") {
    return <div className="col-md-6"><label className="form-label">{label}</label><input type={type} className="form-control" value={form[key] || ""} onChange={(event) => setForm({ ...form, [key]: event.target.value })} /></div>;
  }
  return (
    <div><h2>Website Settings</h2>{message && <div className="alert alert-info">{message}</div>}<form className="bg-white rounded-4 p-4 shadow" onSubmit={save}><div className="row g-3">{field("WhatsApp number/link", "whatsapp")}{field("Contact phone number", "phone", "tel")}{field("Business email", "email", "email")}{field("Instagram link", "instagram")}{field("Facebook link", "facebook")}{field("TikTok link", "tiktok")}{field("Snapchat link", "snapchat")}<div className="col-12"><label className="form-label">About Us description</label><textarea className="form-control" rows="5" value={form.about || ""} onChange={(event) => setForm({ ...form, about: event.target.value })}></textarea></div><div className="col-12"><button className="btn text-white" style={{ backgroundColor: "#e75480" }}>Save Website Settings</button></div></div></form></div>
  );
}

// function CreateAdminLogin() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [admins, setAdmins] = useState([]);
//   useEffect(() => onValue(ref(database, "adminProfiles"), (snapshot) => setAdmins(dataList(snapshot))), []);

//   async function createLogin(event) {
//     event.preventDefault();
//     setMessage("");
//     setError("");
//     setLoading(true);
//     try {
//       const createAdminUser = httpsCallable(functions, "createAdminUser");
//       const result = await createAdminUser({ email, password });
//       setMessage(`Admin login created for ${result.data.email}.`);
//       setEmail("");
//       setPassword("");
//     } catch (createError) {
//       setError(createError.message || "Could not create the admin login.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div>
//       <h2>Create Admin Login</h2>
//       <p className="text-secondary">Create a new administrator account. The password is sent securely to Firebase Authentication and is never saved in the website database.</p>
//       {message && <div className="alert alert-success">{message}</div>}
//       {error && <div className="alert alert-danger">{error}</div>}
//       <form className="bg-white rounded-4 p-4 shadow" style={{ maxWidth: "720px" }} onSubmit={createLogin}>
//         <div className="mb-3">
//           <label className="form-label" htmlFor="newAdminEmail">Admin email</label>
//           <input id="newAdminEmail" type="email" autoComplete="email" className="form-control" value={email} onChange={(event) => setEmail(event.target.value)} required />
//         </div>
//         <div className="mb-3">
//           <label className="form-label" htmlFor="newAdminPassword">Temporary password</label>
//           <input id="newAdminPassword" type="password" autoComplete="new-password" minLength="8" className="form-control" value={password} onChange={(event) => setPassword(event.target.value)} required />
//           <div className="form-text">Use at least 8 characters. Share the login details with the new administrator securely.</div>
//         </div>
//         <button className="btn text-white" style={{ backgroundColor: "#e75480" }} disabled={loading}>{loading ? "Creating login..." : "Create Admin Login"}</button>
//       </form>
//       <section className="bg-white rounded-4 p-4 shadow mt-4">
//         <h3 className="h5" style={{ color: "#071d49" }}>Admin accounts saved in Realtime Database</h3>
//         {admins.length === 0 ? <p className="text-secondary mb-0">No admin profiles have been created from this form yet.</p> : admins.map((admin) => (
//           <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 py-3 border-top" key={admin.id}>
//             <strong className="text-break" style={{ color: "#071d49" }}>{admin.email}</strong>
//             <small className="text-secondary">Created {admin.createdAt ? new Date(admin.createdAt).toLocaleString() : "date unavailable"}</small>
//           </div>
//         ))}
//       </section>
//     </div>
//   );
// }

// function CreateAdminLogin() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [admins, setAdmins] = useState([]);
//   useEffect(() => onValue(ref(database, "adminProfiles"), (snapshot) => setAdmins(dataList(snapshot))), []);

//   async function createLogin(event) {
//     event.preventDefault();
//     setMessage("");
//     setError("");
//     setLoading(true);
//     try {
//       const createAdminUser = httpsCallable(functions, "createAdminUser");
//       const result = await createAdminUser({ email, password });
//       setMessage(`Admin login created for ${result.data.email}.`);
//       setEmail("");
//       setPassword("");
//     } catch (createError) {
//       setError(createError.message || "Could not create the admin login.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div>
//       <h2>Create Admin Login</h2>
//       <p className="text-secondary">Create a new administrator account. The password is sent securely to Firebase Authentication and is never saved in the website database.</p>
//       {message && <div className="alert alert-success">{message}</div>}
//       {error && <div className="alert alert-danger">{error}</div>}
//       <form className="bg-white rounded-4 p-4 shadow" style={{ maxWidth: "720px" }} onSubmit={createLogin}>
//         <div className="mb-3">
//           <label className="form-label" htmlFor="newAdminEmail">Admin email</label>
//           <input id="newAdminEmail" type="email" autoComplete="email" className="form-control" value={email} onChange={(event) => setEmail(event.target.value)} required />
//         </div>
//         <div className="mb-3">
//           <label className="form-label" htmlFor="newAdminPassword">Temporary password</label>
//           <input id="newAdminPassword" type="password" autoComplete="new-password" minLength="8" className="form-control" value={password} onChange={(event) => setPassword(event.target.value)} required />
//           <div className="form-text">Use at least 8 characters. Share the login details with the new administrator securely.</div>
//         </div>
//         <button className="btn text-white" style={{ backgroundColor: "#e75480" }} disabled={loading}>{loading ? "Creating login..." : "Create Admin Login"}</button>
//       </form>
//       <section className="bg-white rounded-4 p-4 shadow mt-4">
//         <h3 className="h5" style={{ color: "#071d49" }}>Admin accounts saved in Realtime Database</h3>
//         {admins.length === 0 ? <p className="text-secondary mb-0">No admin profiles have been created from this form yet.</p> : admins.map((admin) => (
//           <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 py-3 border-top" key={admin.id}>
//             <strong className="text-break" style={{ color: "#071d49" }}>{admin.email}</strong>
//             <small className="text-secondary">Created {admin.createdAt ? new Date(admin.createdAt).toLocaleString() : "date unavailable"}</small>
//           </div>
//         ))}
//       </section>
//     </div>
//   );
// }

// function AdminDashboard({ previewMode = false }) {
//   const [user, setUser] = useState(auth.currentUser);
//   const [section, setSection] = useState("overview");
//   const [counts, setCounts] = useState({ products: 0, videos: 0, comments: 0 });
//   useEffect(() => onAuthStateChanged(auth, setUser), []);
//   useEffect(() => {
//     const unsubscribers = [
//       onValue(ref(database, "products"), (snapshot) => setCounts((old) => ({ ...old, products: snapshot.val() ? Object.keys(snapshot.val()).length : 0 }))),
//       onValue(ref(database, "videos"), (snapshot) => setCounts((old) => ({ ...old, videos: snapshot.val() ? Object.keys(snapshot.val()).length : 0 }))),
//       onValue(ref(database, "comments"), (snapshot) => setCounts((old) => ({ ...old, comments: snapshot.val() ? Object.keys(snapshot.val()).length : 0 }))),
//     ];
//     return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
//   }, []);
//   if (!user && !previewMode) return <Navigate to="/admin/login" replace />;
//   async function logout() { await signOut(auth); }
//   const menu = [
//     ["overview", "Dashboard Overview"], ["products", "Manage Products"], ["videos", "Manage Videos"],
//     ["comments", "Manage Comments"], ["pixels", "Tracking Pixels"], ["settings", "Website Settings"],
//     ...(!previewMode ? [["createAdmin", "Admin Sign Up / Create Login"]] : []),
//   ];
//   return (
//     <div className="min-vh-100 row g-0" style={{ backgroundColor: "#f4f7fb" }}>
//       <aside className="col-12 col-lg-3 col-xl-2 text-white p-4 d-flex flex-column" style={{ backgroundColor: "#071d49" }}>
//         <img src={logoImage} alt="PGI Emporium" className="rounded-3 mb-3" style={{ width: "82px", height: "82px", objectFit: "contain", backgroundColor: "#fff" }} />
//         <h2 className="h5">Admin</h2>
//         <nav className="d-grid gap-2 mt-4">
//           {menu.map(([key, label]) => (
//             <button
//               key={key}
//               className="btn text-start"
//               style={{ color: "#dbe6f5", backgroundColor: section === key ? "#e75480" : "transparent" }}
//               onClick={() => setSection(key)}
//             >
//               {label}
//             </button>
//           ))}
//         </nav>
//         {previewMode
//           ? <Link className="btn mt-4 text-white" style={{ backgroundColor: "rgba(255,255,255,.1)" }} to="/">Exit preview</Link>
//           : <button className="btn mt-4 text-white" style={{ backgroundColor: "rgba(255,255,255,.1)" }} onClick={logout}>Logout</button>}
//       </aside>
//       <main className="col p-3 p-lg-4" style={{ minWidth: 0 }}>
//         {previewMode && <div className="alert alert-warning mb-4">Local preview only: Firebase admin changes require an authenticated, authorized admin account.</div>}
//         {section === "overview" && <div><h1 className="h2 mb-4" style={{ color: "#071d49" }}>Dashboard Overview</h1><div className="row g-4"><div className="col-md-4"><article className="bg-white rounded-4 p-4 shadow-sm h-100"><span className="fs-3" style={{ color: "#e75480" }}>◆</span><h3 className="display-5 mt-2" style={{ color: "#071d49" }}>{counts.products}</h3><p className="mb-0">Total Products</p></article></div><div className="col-md-4"><article className="bg-white rounded-4 p-4 shadow-sm h-100"><span className="fs-3" style={{ color: "#e75480" }}>▶</span><h3 className="display-5 mt-2" style={{ color: "#071d49" }}>{counts.videos}</h3><p className="mb-0">Uploaded Videos</p></article></div><div className="col-md-4"><article className="bg-white rounded-4 p-4 shadow-sm h-100"><span className="fs-3" style={{ color: "#e75480" }}>💬</span><h3 className="display-5 mt-2" style={{ color: "#071d49" }}>{counts.comments}</h3><p className="mb-0">Customer Comments</p></article></div></div>{!previewMode && <article className="mt-4 bg-white rounded-4 p-4 shadow-sm d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3" style={{ borderLeft: "4px solid #e75480" }}><div><h2 className="h5 mb-2" style={{ color: "#071d49" }}>Create an administrator login</h2><p className="mb-0">Add an admin account and save its profile in Realtime Database.</p></div><button className="btn text-white" style={{ backgroundColor: "#e75480" }} onClick={() => setSection("createAdmin")}>Open Admin Sign Up</button></article>}</div>}
//         {section === "products" && <ManageProducts />}
//         {section === "videos" && <ManageVideos />}
//         {section === "comments" && <ManageComments />}
//         {section === "pixels" && <ManagePixels />}
//         {section === "settings" && <WebsiteSettings />}
//         {section === "createAdmin" && <CreateAdminLogin />}
//       </main>
//     </div>
//   );
// }

// function AdminRoute() {
//   const [access, setAccess] = useState("checking");
//   useEffect(() => {
//     if (import.meta.env.DEV) return undefined;
//     let adminUnsubscribe;
//     const authUnsubscribe = onAuthStateChanged(auth, (user) => {
//       if (adminUnsubscribe) adminUnsubscribe();
//       if (!user) {
//         setAccess("signed-out");
//         return;
//       }
//       setAccess("checking");
//       adminUnsubscribe = onValue(
//         ref(database, `admins/${user.uid}`),
//         (snapshot) => setAccess(snapshot.val() === true ? "admin" : "denied"),
//         (error) => {
//           console.error("Could not verify admin access.", error);
//           setAccess("denied");
//         },
//       );
//     });
//     return () => {
//       authUnsubscribe();
//       if (adminUnsubscribe) adminUnsubscribe();
//     };
//   }, []);

  // if (import.meta.env.DEV) return <AdminDashboard previewMode />;
  // if (access === "checking") return <div className="min-vh-100 d-flex align-items-center justify-content-center">Checking admin access...</div>;
  // if (access === "signed-out") return <AdminLogin />;
  // if (access === "denied") {
  //   return (
  //     <div className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ background: "linear-gradient(135deg, #071d49, #1d63c4)" }}>
  //       <div className="w-100 bg-white rounded-4 p-4 shadow text-center" style={{ maxWidth: "420px" }}>
  //         <h1 className="h2 mb-4" style={{ color: "#071d49" }}>Access denied</h1>
  //         <p className="mb-2">This account is not authorized to access the admin dashboard.</p>
  //         {auth.currentUser?.email && <p className="text-secondary mb-3">Signed in as {auth.currentUser.email}</p>}
  //         <Link to="/admin/signup" className="btn w-100 mb-2 text-white" style={{ backgroundColor: "#e75480" }}>Continue first-time admin setup</Link>
  //         <button className="btn w-100 text-white" style={{ backgroundColor: "#071d49" }} onClick={() => signOut(auth)}>Sign out</button>
  //       </div>
  //     </div>
  //   );
  // }
  // return <AdminDashboard />;
// }

function AdminDashboard({ previewMode = false }) {
  const [user, setUser] = useState(auth.currentUser);
  const [section, setSection] = useState("overview");
  const [counts, setCounts] = useState({ products: 0, videos: 0, comments: 0 });

  useEffect(() => onAuthStateChanged(auth, setUser), []);
  useEffect(() => {
    const unsubscribers = [
      onValue(ref(database, "products"), (snapshot) => setCounts((old) => ({ ...old, products: snapshot.val() ? Object.keys(snapshot.val()).length : 0 }))),
      onValue(ref(database, "videos"), (snapshot) => setCounts((old) => ({ ...old, videos: snapshot.val() ? Object.keys(snapshot.val()).length : 0 }))),
      onValue(ref(database, "comments"), (snapshot) => setCounts((old) => ({ ...old, comments: snapshot.val() ? Object.keys(snapshot.val()).length : 0 }))),
    ];
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, []);

  if (!user && !previewMode) return <Navigate to="/admin/login" replace />;
  async function logout() { await signOut(auth); }
  const menu = [
    ["overview", "Dashboard Overview"],
    ["products", "Manage Products"],
    ["videos", "Manage Videos"],
    ["comments", "Manage Comments"],
    ["pixels", "Tracking Pixels"],
    ["settings", "Website Settings"],
    ...(!previewMode ? [["createAdmin", "Admin Sign Up / Create Login"]] : []),
  ];

  return (
    <div className="min-vh-100 row g-0" style={{ backgroundColor: "#f4f7fb" }}>
      <aside className="col-12 col-lg-3 col-xl-2 text-white p-4 d-flex flex-column" style={{ backgroundColor: "#071d49" }}>
        <img src={logoImage} alt="PGI Emporium" className="rounded-3 mb-3" style={{ width: "82px", height: "82px", objectFit: "contain", backgroundColor: "#fff" }} />
        <h2 className="h5">Admin</h2>
        <nav className="d-grid gap-2 mt-4">
          {menu.map(([key, label]) => (
            <button key={key} className="btn text-start" style={{ color: "#dbe6f5", backgroundColor: section === key ? "#e75480" : "transparent" }} onClick={() => setSection(key)}>
              {label}
            </button>
          ))}
        </nav>
        {previewMode
          ? <Link className="btn mt-4 text-white" style={{ backgroundColor: "rgba(255,255,255,.1)" }} to="/">Exit preview</Link>
          : <button className="btn mt-4 text-white" style={{ backgroundColor: "rgba(255,255,255,.1)" }} onClick={logout}>Logout</button>}
      </aside>
      <main className="col p-3 p-lg-4" style={{ minWidth: 0 }}>
        {previewMode && <div className="alert alert-warning mb-4">Local preview only: Firebase admin changes require an authenticated, authorized admin account.</div>}
        {section === "overview" && (
          <div>
            <h1 className="h2 mb-4" style={{ color: "#071d49" }}>Dashboard Overview</h1>
            <div className="row g-4">
              <div className="col-md-4"><article className="bg-white rounded-4 p-4 shadow-sm h-100"><span className="fs-3" style={{ color: "#e75480" }}>◆</span><h3 className="display-5 mt-2" style={{ color: "#071d49" }}>{counts.products}</h3><p className="mb-0">Total Products</p></article></div>
              <div className="col-md-4"><article className="bg-white rounded-4 p-4 shadow-sm h-100"><span className="fs-3" style={{ color: "#e75480" }}>▶</span><h3 className="display-5 mt-2" style={{ color: "#071d49" }}>{counts.videos}</h3><p className="mb-0">Uploaded Videos</p></article></div>
              <div className="col-md-4"><article className="bg-white rounded-4 p-4 shadow-sm h-100"><span className="fs-3" style={{ color: "#e75480" }}>💬</span><h3 className="display-5 mt-2" style={{ color: "#071d49" }}>{counts.comments}</h3><p className="mb-0">Customer Comments</p></article></div>
            </div>
            {!previewMode && <article className="mt-4 bg-white rounded-4 p-4 shadow-sm"><h2 className="h5" style={{ color: "#071d49" }}>Create an administrator login</h2><p>Add an admin account and save its profile in Realtime Database.</p><button className="btn text-white" style={{ backgroundColor: "#e75480" }} onClick={() => setSection("createAdmin")}>Open Admin Sign Up</button></article>}
          </div>
        )}
        {section === "products" && <ManageProducts />}
        {section === "videos" && <ManageVideos />}
        {section === "comments" && <ManageComments />}
        {section === "pixels" && <ManagePixels />}
        {section === "settings" && <WebsiteSettings />}
        {section === "createAdmin" && <CreateAdminLogin />}
      </main>
    </div>
  );
}

function AdminRoute() {
  const [access, setAccess] = useState("checking");

  useEffect(() => {
    if (import.meta.env.DEV) return undefined;
    let adminUnsubscribe;
    const authUnsubscribe = onAuthStateChanged(auth, (user) => {
      if (adminUnsubscribe) adminUnsubscribe();
      if (!user) {
        setAccess("signed-out");
        return;
      }
      setAccess("checking");
      adminUnsubscribe = onValue(
        ref(database, `admins/${user.uid}`),
        (snapshot) => setAccess(snapshot.val() === true ? "admin" : "denied"),
        (error) => {
          console.error("Could not verify admin access.", error);
          setAccess("denied");
        },
      );
    });
    return () => {
      authUnsubscribe();
      if (adminUnsubscribe) adminUnsubscribe();
    };
  }, []);

  if (import.meta.env.DEV) return <AdminDashboard previewMode />;
  if (access === "checking") return <div className="min-vh-100 d-flex align-items-center justify-content-center">Checking admin access...</div>;
  if (access === "signed-out") return <Navigate to="/admin/login" replace />;
  if (access === "denied") {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ background: "linear-gradient(135deg, #071d49, #1d63c4)" }}>
        <div className="w-100 bg-white rounded-4 p-4 shadow text-center" style={{ maxWidth: "420px" }}>
          <h1 className="h2 mb-4" style={{ color: "#071d49" }}>Access denied</h1>
          <p className="mb-2">This account is not authorized to access the admin dashboard.</p>
          {auth.currentUser?.email && <p className="text-secondary mb-3">Signed in as {auth.currentUser.email}</p>}
          <button className="btn w-100 text-white" style={{ backgroundColor: "#071d49" }} onClick={() => signOut(auth)}>Sign out</button>
        </div>
      </div>
    );
  }
  return <AdminDashboard />;
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin/login" element={import.meta.env.DEV ? <Navigate to="/admin" replace /> : <AdminLogin />} />
        <Route path="/admin" element={<AdminRoute />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
