import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Minus, Plus, X, ShoppingBag, ArrowLeft, Banknote, MessageCircle, Check, ShieldCheck, QrCode, Lock,
} from "lucide-react";
import { useCart } from "./CartContext";
import "./Cart.css";

/* ------------------------------------------------------------------ */
/*  SETTINGS — edit these                                              */
/* ------------------------------------------------------------------ */

/** WhatsApp number that receives every confirmed order (digits only, with country code). */
const WHATSAPP_NUMBER = "917558028950";

const STORE_NAME = "AL NASR";

/** URL of your payment server (see server.js). Put VITE_API_URL in your .env file,
    e.g. VITE_API_URL=https://api.yourshop.com/api   (for local testing: http://localhost:5000/api) */
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

/** Prices are shown in Indian Rupees (₹). */
const formatPrice = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

const PAYMENT_METHODS = [
  {
    id: "online",
    label: "Pay online",
    hint: "UPI, QR, GPay, PhonePe, cards & netbanking — verified automatically",
    icon: QrCode,
  },
  { id: "cod", label: "Cash on delivery", hint: "Pay when your order arrives", icon: Banknote },
];

/* ------------------------------------------------------------------ */

const EMPTY_FORM = { name: "", phone: "", email: "", address: "", city: "", notes: "" };

/* name with the chosen weight (only added if the name does not already show it) */
const label = (i) => (i.weight && !/\(/.test(i.name) ? `${i.name} (${i.weight})` : i.name);

function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = "Please enter your full name";
  if (f.phone.replace(/\D/g, "").length < 8) e.phone = "Please enter a valid phone number";
  if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Please enter a valid email";
  if (f.address.trim().length < 6) e.address = "Please enter your delivery address";
  if (f.city.trim().length < 2) e.city = "Please enter your city";
  return e;
}

/* loads Razorpay's checkout script once */
const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

/**
 * Opens the payment popup and resolves with the VERIFIED payment details,
 * or null if the customer closed the popup / the payment was not verified.
 * Throws an Error with a readable message if something fails before the popup.
 */
async function payOnline(order) {
  const loaded = await loadRazorpay();
  if (!loaded) throw new Error("Could not load the payment window. Check your internet and try again.");

  // 1) ask our server to create the payment order
  const res = await fetch(`${API_URL}/create-order`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      orderId: order.id,
      amount: order.subtotal,
      items: order.items,
      customer: order.customer,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not start the payment. Please try again.");

  // 2) open the payment popup on our own page
  return new Promise((resolve) => {
    const rzp = new window.Razorpay({
      key: data.keyId,
      amount: data.amount,
      currency: "INR",
      name: STORE_NAME,
      description: `Order ${order.id}`,
      order_id: data.razorpayOrderId,
      prefill: {
        name: order.customer.name,
        email: order.customer.email,
        contact: order.customer.phone,
      },
      notes: { orderId: order.id },
      theme: { color: "#344638" },
      // 3) payment done → our server checks the signature
      handler: async (resp) => {
        try {
          const v = await fetch(`${API_URL}/verify-payment`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...resp, order }),
          });
          const vd = await v.json().catch(() => ({}));
          resolve(v.ok && vd.verified ? resp : null);
        } catch {
          resolve(null);
        }
      },
      modal: { ondismiss: () => resolve(null) },
    });
    rzp.open();
  });
}

/* the message that is sent to the shop's WhatsApp */
function buildOrderText(order) {
  const lines = order.items.map((i) => `• ${label(i)} × ${i.qty} — ${formatPrice(i.price * i.qty)}`);
  const payLines =
    order.payment === "online"
      ? [
          "Payment: PAID ONLINE ✅ (verified)",
          `Payment ID: ${order.paymentRef}`,
          `Amount paid: ${formatPrice(order.subtotal)}`,
        ]
      : ["Payment: Cash on delivery (pay when the order arrives)"];

  return [
    `*New order ${order.id} — ${STORE_NAME}*`,
    `Date: ${new Date(order.date).toLocaleString("en-IN")}`,
    "",
    "*Items*",
    ...lines,
    "",
    `*Total: ${formatPrice(order.subtotal)}*`,
    "",
    "*Payment*",
    ...payLines,
    "",
    "*Delivery details*",
    `Name: ${order.customer.name}`,
    `Phone: ${order.customer.phone}`,
    order.customer.email ? `Email: ${order.customer.email}` : null,
    `Address: ${order.customer.address}, ${order.customer.city}`,
    order.customer.notes ? `Notes: ${order.customer.notes}` : null,
  ].filter((l) => l !== null).join("\n");
}

const whatsappUrl = (order) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildOrderText(order))}`;

function saveOrder(order) {
  try {
    const all = JSON.parse(localStorage.getItem("alnasr-orders") || "[]");
    all.unshift(order);
    localStorage.setItem("alnasr-orders", JSON.stringify(all.slice(0, 50)));
  } catch {
    /* storage unavailable — order is still completed */
  }
}

/**
 * Cart page — route: /cart
 * Payment: Pay online (verified automatically by the server) or Cash on delivery.
 * The order is placed ONLY after the online payment is verified.
 */
export default function Cart() {
  const { items, count, subtotal, setQty, remove, clear } = useCart();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [payment, setPayment] = useState("online");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [placed, setPlaced] = useState(null);
  const [orderId] = useState(() => `AN-${Date.now().toString(36).toUpperCase()}`);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const finish = (order) => {
    saveOrder(order);
    setPlaced(order);
    clear();
    window.scrollTo({ top: 0, behavior: "smooth" });
    // if the phone blocks this popup, the thank-you page has a WhatsApp button
    try { window.open(whatsappUrl(order), "_blank", "noopener"); } catch { /* ignore */ }
  };

  const placeOrder = async (ev) => {
    ev.preventDefault();
    if (busy) return;
    setNotice("");

    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = document.querySelector(".ct-field.has-error input, .ct-field.has-error textarea");
      first?.focus();
      return;
    }

    const method = PAYMENT_METHODS.find((m) => m.id === payment);
    const order = {
      id: orderId,
      date: new Date().toISOString(),
      items: items.map(({ id, name, price, qty, category, weight }) => ({ id, name, price, qty, category, weight })),
      subtotal,
      customer: { ...form },
      payment,
      paymentLabel: method.label,
    };

    /* ----- online: pay first, order is placed only after verification ----- */
    if (payment === "online") {
      setBusy(true);
      try {
        const paid = await payOnline(order);
        if (paid) {
          finish({
            ...order,
            paymentRef: paid.razorpay_payment_id,
            paymentStatus: "paid-verified",
          });
        } else {
          setNotice("Payment was not completed, so no order was placed and you have not been charged. You can try again.");
        }
      } catch (err) {
        setNotice(err.message || "Something went wrong with the payment. Please try again.");
      } finally {
        setBusy(false);
      }
      return;
    }

    /* ----- cash on delivery ----- */
    finish(order);
  };

  /* ---------- order confirmed ---------- */
  if (placed) {
    return (
      <main className="ct ct-done">
        <span className="ct-done__icon"><Check size={30} strokeWidth={1.6} /></span>
        <h1 className="ct-title">Thank you, {placed.customer.name.split(" ")[0]}</h1>
        <p className="ct-muted">
          Your order <strong>{placed.id}</strong> has been placed
          {placed.payment === "online" ? " and your payment is confirmed" : ""}. Your order details were sent to
          our WhatsApp.
        </p>
        <div className="ct-done__box">
          {placed.items.map((i) => (
            <div key={i.id}><span>{label(i)} × {i.qty}</span><b>{formatPrice(i.price * i.qty)}</b></div>
          ))}
          <div className="ct-done__total"><span>Total</span><b>{formatPrice(placed.subtotal)}</b></div>
          <small>
            Payment: {placed.paymentLabel}
            {placed.paymentRef ? ` · paid ✔ · ID ${placed.paymentRef}` : ""}
          </small>
        </div>
        <a className="ct-wa" href={whatsappUrl(placed)} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={18} strokeWidth={1.6} /> Send order details on WhatsApp
        </a>
        <p className="ct-muted ct-wa-hint">WhatsApp did not open? Tap the button above.</p>
        <Link to="/" className="ct-btn ct-done__continue">Continue shopping</Link>
      </main>
    );
  }

  /* ---------- empty ---------- */
  if (items.length === 0) {
    return (
      <main className="ct ct-empty">
        <ShoppingBag size={44} strokeWidth={1.1} aria-hidden="true" />
        <h1 className="ct-title">Your bag is empty</h1>
        <p className="ct-muted">Dates, nuts, chocolates and gifts are waiting for you.</p>
        <div className="ct-empty-links">
          <Link to="/dates" className="ct-btn">Shop dates</Link>
          <Link to="/gift-hampers" className="ct-btn ct-btn-ghost">Gift hampers</Link>
          <Link to="/drinks-beverages" className="ct-btn ct-btn-ghost">Drinks</Link>
        </div>
      </main>
    );
  }

  const field = (key, text, props = {}) => (
    <label className={`ct-field${errors[key] ? " has-error" : ""}${props.wide ? " is-wide" : ""}`}>
      <span>{text}{props.optional && <em> (optional)</em>}</span>
      {props.area ? (
        <textarea rows={3} value={form[key]} onChange={set(key)} autoComplete={props.ac} />
      ) : (
        <input
          type={props.type || "text"}
          inputMode={props.mode}
          value={form[key]}
          onChange={set(key)}
          autoComplete={props.ac}
        />
      )}
      {errors[key] && <small role="alert">{errors[key]}</small>}
    </label>
  );

  return (
    <main className="ct">
      <div className="ct-head">
        <div>
          <h1 className="ct-title">Shopping bag</h1>
          <p className="ct-muted">{count} {count === 1 ? "item" : "items"}</p>
        </div>
        <Link to="/dates" className="ct-back"><ArrowLeft size={16} /> Continue shopping</Link>
      </div>

      <form className="ct-grid" onSubmit={placeOrder} noValidate>
        <div className="ct-main">
          {/* 1 · items */}
          <section aria-labelledby="ct-h-items">
            <h2 className="ct-h" id="ct-h-items"><b>1</b> Your items</h2>
            <ul className="ct-list">
              {items.map((it) => (
                <li key={it.id} className="ct-item">
                  <div className="ct-thumb" aria-hidden="true">
                    {it.image ? <img src={it.image} alt="" /> : <span>{it.name.slice(0, 2)}</span>}
                  </div>

                  <div className="ct-info">
                    <span className="ct-name">{it.name}</span>
                    <span className="ct-cat">
                      {[it.category, it.weight && (it.weight === "1kg" ? "1 KG" : it.weight)].filter(Boolean).join(" · ")}
                    </span>
                    <span className="ct-unit">{formatPrice(it.price)}</span>

                    <div className="ct-qty" role="group" aria-label={`Quantity for ${it.name}`}>
                      <button type="button" onClick={() => setQty(it.id, it.qty - 1)} disabled={it.qty <= 1 || busy} aria-label="Decrease quantity">
                        <Minus size={14} />
                      </button>
                      <span aria-live="polite">{it.qty}</span>
                      <button type="button" onClick={() => setQty(it.id, it.qty + 1)} disabled={busy} aria-label="Increase quantity">
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="ct-line">
                    <strong>{formatPrice(it.price * it.qty)}</strong>
                    <button type="button" className="ct-remove" onClick={() => remove(it.id)} disabled={busy} aria-label={`Remove ${it.name}`}>
                      <X size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* 2 · delivery */}
          <section aria-labelledby="ct-h-deliv">
            <h2 className="ct-h" id="ct-h-deliv"><b>2</b> Delivery details</h2>
            <div className="ct-fields">
              {field("name", "Full name", { ac: "name" })}
              {field("phone", "Phone number", { type: "tel", mode: "tel", ac: "tel" })}
              {field("email", "Email", { type: "email", mode: "email", ac: "email", optional: true })}
              {field("city", "City", { ac: "address-level2" })}
              {field("address", "Delivery address", { ac: "street-address", wide: true, area: true })}
              {field("notes", "Order notes", { wide: true, area: true, optional: true })}
            </div>
          </section>

          {/* 3 · payment */}
          <section aria-labelledby="ct-h-pay">
            <h2 className="ct-h" id="ct-h-pay"><b>3</b> Payment</h2>
            <div className="ct-pay" role="radiogroup" aria-label="Payment method">
              {PAYMENT_METHODS.map((m) => {
                const Icon = m.icon;
                return (
                  <label key={m.id} className={`ct-pay__opt${payment === m.id ? " is-on" : ""}`}>
                    <input
                      type="radio"
                      name="payment"
                      value={m.id}
                      checked={payment === m.id}
                      disabled={busy}
                      onChange={() => { setPayment(m.id); setNotice(""); }}
                    />
                    <span className="ct-pay__icon"><Icon size={20} strokeWidth={1.4} /></span>
                    <span className="ct-pay__txt">
                      <strong>{m.label}</strong>
                      <small>{m.hint}</small>
                    </span>
                    <span className="ct-pay__dot" aria-hidden="true" />
                  </label>
                );
              })}
            </div>

            {payment === "online" && (
              <div className="ct-online">
                <Lock size={18} strokeWidth={1.5} />
                <p>
                  Tap <b>Pay {formatPrice(subtotal)} securely</b>. A secure payment window opens right here on
                  this site. Your order is placed <b>automatically</b> only after your payment is verified.
                </p>
              </div>
            )}
            {notice && <p className="ct-notice" role="alert">{notice}</p>}
          </section>
        </div>

        {/* summary */}
        <aside className="ct-summary" aria-label="Order summary">
          <h2>Order summary</h2>
          <ul className="ct-sum-items">
            {items.map((it) => (
              <li key={it.id}><span>{label(it)} <em>× {it.qty}</em></span><b>{formatPrice(it.price * it.qty)}</b></li>
            ))}
          </ul>
          <dl>
            <div><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
            <div><dt>Delivery</dt><dd>Confirmed after your order</dd></div>
          </dl>
          <div className="ct-total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></div>
          <button type="submit" className="ct-btn ct-btn-block" disabled={busy}>
            {busy
              ? "Waiting for payment…"
              : payment === "online"
                ? `Pay ${formatPrice(subtotal)} securely`
                : "Place order"}
          </button>
          <p className="ct-secure">
            <ShieldCheck size={15} />
            {payment === "online"
              ? "Payments are processed securely by Razorpay. We never see your card or UPI PIN."
              : "Your order details are sent to us on WhatsApp after you place the order."}
          </p>
          <button type="button" className="ct-clear" onClick={clear} disabled={busy}>Clear bag</button>
        </aside>
      </form>
    </main>
  );
}