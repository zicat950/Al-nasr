import React, { useEffect } from 'react';
import { Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from './Navbar';
import Hero from './Hero';
import About from './About';
import Dates from './Dates';
import Nuts from './Nuts.jsx'; /* explicit ".jsx" so a same-named .js file can never be picked by mistake */
import Chocolates from './Chocolates';
import Gift from './Gift';
import Drinks from './Drinks';
import MoreProducts from './MoreProducts.jsx'; /* ".jsx" is required: there is also a MoreProducts.js (animations) */
import Contact from './Contact';
import Cart from './Cart';
import Wishlist from './Wishlist';
import Search from './Search';

import './App.css';

gsap.registerPlugin(ScrollTrigger);

/* Scroll to top on every page change and re-measure the pinned/scroll animations.
   Depends on pathname only, so "?type=..." filter links don't jump to the top. */
function ScrollManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const t = setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => clearTimeout(t);
  }, [pathname]);
  return null;
}

/* The home page keeps your original stack of sections.
   "More to Explore" now sits right after Drinks, so it shows while scrolling down. */
function Home() {
  return (
    <>
      <Hero key="hero" />
      <About key="home-about" />
      <Dates key="dates" />
      <Nuts key="nuts" />
      <Chocolates key="chocolates" />
      <Gift key="gift" />
      <Drinks key="drinks" shopHref="/search?q=drinks" />
      <MoreProducts key="more-products" embedded />
      <Contact key="contact" />
    </>
  );
}

/* Simple page so a link never goes blank. It shows the address that failed,
   so a wrong link is easy to spot. */
function Placeholder({ title, showPath }) {
  const { pathname } = useLocation();
  return (
    <main style={{ minHeight: '55vh', display: 'grid', placeContent: 'center', textAlign: 'center', gap: 12, padding: 24, background: '#f1f2ec', color: '#26372d' }}>
      <h1 style={{ margin: 0 }}>{title}</h1>
      {showPath
        ? <p style={{ margin: 0, opacity: 0.7 }}>No page exists at <code>{pathname}</code></p>
        : <p style={{ margin: 0, opacity: 0.7 }}>This page is coming soon.</p>}
      <Link to="/">Back to home</Link>
    </main>
  );
}

/* If a page throws while rendering, show the real error ON THE PAGE instead of a blank/black screen. */
class PageBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('[Page crashed]', error, info); }
  render() {
    if (!this.state.error) return this.props.children;
    const e = this.state.error;
    return (
      <main style={{ minHeight: '60vh', padding: '56px 24px', background: '#f1f2ec', color: '#17251c', fontFamily: 'system-ui, sans-serif' }}>
        <h1 style={{ margin: '0 0 12px' }}>This page hit an error</h1>
        <p style={{ margin: '0 0 16px', opacity: 0.75 }}>Send a screenshot of the box below so it can be fixed.</p>
        <pre style={{ whiteSpace: 'pre-wrap', background: '#fff', padding: 16, border: '1px solid #b5a689', borderRadius: 8, fontSize: 13 }}>
          {String((e && (e.stack || e.message)) || e).slice(0, 1800)}
        </pre>
        <Link to="/">Back to home</Link>
      </main>
    );
  }
}

/* Every page lives inside ONE wrapper element that is replaced as a whole on each route change.
   GSAP's ScrollTrigger pins wrap sections in "pin-spacer" elements; without this wrapper React tries to
   remove those sections one by one, fails, and the next page stays blank (navbar visible, page black).
   "display: contents" means the wrapper adds no box, so your layout does not change. */
function RouteShell({ children }) {
  const { pathname } = useLocation();
  return (
    <div key={pathname} className="route-shell" style={{ display: 'contents' }}>
      <PageBoundary>{children}</PageBoundary>
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Navbar />
      <RouteShell>
      <Routes>
        <Route path="/" element={<Home />} />

        {/* every navbar link has its own page */}
        <Route path="/about" element={<About key="about" />} />
        <Route path="/dates" element={<Dates key="dates-page" />} />
        <Route path="/nuts-dry-fruits" element={<Nuts key="nuts-page" />} />
        <Route path="/chocolates" element={<Chocolates key="chocolates-page" />} />
        <Route path="/gift-hampers" element={<Gift key="gift-page" />} />
        <Route path="/drinks-beverages" element={<Drinks key="drinks-page" shopHref="/search?q=drinks" />} />
        <Route path="/more-products" element={<MoreProducts key="more-products-page" />} />
        <Route path="/contact" element={<Contact key="contact-page" />} />

        {/* shopping — the cart answers to every common address */}
        <Route path="/search" element={<Search />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/bag" element={<Navigate to="/cart" replace />} />
        <Route path="/shopping-cart" element={<Navigate to="/cart" replace />} />
        <Route path="/checkout" element={<Navigate to="/cart" replace />} />
        <Route path="/account" element={<Placeholder title="My account" />} />
        <Route path="/wishlist" element={<Wishlist />} />

        <Route path="*" element={<Placeholder title="Page not found" showPath />} />
      </Routes>
      </RouteShell>
    </>
  );
}