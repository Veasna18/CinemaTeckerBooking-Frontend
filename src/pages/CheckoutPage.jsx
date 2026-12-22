import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useBooking from "../hooks/useBooking";
import { formatShowtime } from "../utils/dateTime";

const API = import.meta.env.VITE_API_URL;

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { booking, updateBooking, ticketTotal, concessionTotal, total } = useBooking();
  const [name, setName] = useState(booking.customerName || "");
  const [email, setEmail] = useState(booking.customerEmail || "");
  const [phone, setPhone] = useState(booking.customerPhone || "");
  const [paymentMethod, setPaymentMethod] = useState("Pay at counter");
  const [promoCode, setPromoCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(null);
  const [applyingPromo, setApplyingPromo] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const subtotal = ticketTotal + concessionTotal;
  const discountAmount = appliedDiscount?.discountAmount || 0;
  const payableTotal = Math.max(0, subtotal - discountAmount);

  async function applyPromo(event) {
    event.preventDefault();
    setError("");
    setApplyingPromo(true);
    try {
      const response = await fetch(
        `${API}/ValidateDiscount.php?code=${encodeURIComponent(promoCode)}&subtotal=${encodeURIComponent(subtotal)}`
      );
      const data = await response.json();
      if (!response.ok || data.success === false) {
        throw new Error(data.error || "Promo code could not be applied.");
      }
      setAppliedDiscount(data);
      setPromoCode(data.code);
    } catch (err) {
      setAppliedDiscount(null);
      setError(err.message);
    } finally {
      setApplyingPromo(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!booking.showtime?.ShowtimeID || booking.seats.length === 0) {
      setError("Please select a showtime and seats first.");
      return;
    }
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    if (!cleanName || cleanName.length > 120 || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      setError("Please enter a valid name and email address.");
      return;
    }
    if (!/^[0-9+\s().-]{7,30}$/.test(cleanPhone)) {
      setError("Please enter a valid phone number.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API}/Booking.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: cleanName,
          customerEmail: cleanEmail,
          customerPhone: cleanPhone,
          paymentMethod,
          showtimeId: Number(booking.showtime.ShowtimeID),
          seatIds: booking.seats.map((seat) => Number(seat.SeatID)),
          concessions: booking.concessions.map((item) => ({
            concessionId: Number(item.ConcessionID),
            quantity: Number(item.quantity),
          })),
          promoCode: appliedDiscount?.code || "",
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Booking failed.");
      updateBooking({ customerName: cleanName, customerEmail: cleanEmail, customerPhone: cleanPhone, paymentMethod, confirmation: data.booking });
      navigate("/success");
    } catch (e) {
      setError(e instanceof TypeError ? "Unable to connect to the booking server. Please try again." : e.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="container page-section checkout-page">
      <div>
        <p className="eyebrow">ALMOST THERE</p>
        <h1>Checkout</h1>
        <p>Confirm your contact details and payment option. Payment is currently recorded as a reservation choice.</p>
        <form className="checkout-form" onSubmit={submit}>
          <label htmlFor="customerName">Full name</label>
          <input id="customerName" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" />
          <label htmlFor="customerEmail">Email address</label>
          <input id="customerEmail" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <label htmlFor="customerPhone">Phone number</label>
          <input id="customerPhone" type="tel" autoComplete="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. +855 12 345 678" />
          <div className="promo-code-form">
            <label htmlFor="promoCode">Promo code</label>
            <div className="promo-code-row">
              <input
                id="promoCode"
                type="text"
                maxLength={40}
                value={promoCode}
                onChange={(event) => {
                  setPromoCode(event.target.value.toUpperCase());
                  setAppliedDiscount(null);
                }}
                placeholder="Enter promo code"
              />
              <button type="button" className="btn btn-secondary" onClick={applyPromo} disabled={applyingPromo || !promoCode.trim()}>
                {applyingPromo ? "Checking..." : "Apply"}
              </button>
            </div>
            {appliedDiscount && (
              <p className="admin-success" role="status">
                {appliedDiscount.code} applied: -${discountAmount.toFixed(2)}
              </p>
            )}
          </div>
          <fieldset className="payment-methods">
            <legend>Payment method</legend>
            {[
              ["Pay at counter", "Counter"],
              ["Cash", "Cash"],
              ["Card (at counter)", "Card"],
              ["KHQR (at counter)", "KHQR"],
            ].map(([value, label]) => (
              <label
                className={`payment-option${paymentMethod === value ? " active" : ""}`}
                key={value}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={value}
                  checked={paymentMethod === value}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>{submitting ? "Processing..." : "Confirm booking"}</button>
        </form>
      </div>
      <aside className="booking-summary">
        <h3>Order summary</h3>
        <p>Movie: {booking.movie?.Title || "Selected movie"}</p>
        <p>Showtime: {booking.showtime?.StartTime ? formatShowtime(booking.showtime.StartTime) : "Selected showtime"}</p>
        <p>Tickets: {booking.seats.length}</p>
        <p>Seats: {booking.seats.map((seat) => `${seat.RowLabel}${seat.SeatNumber}`).join(", ")}</p>
        <p>Tickets total: ${ticketTotal.toFixed(2)}</p>
        <p>Snacks & drinks: ${concessionTotal.toFixed(2)}</p>
        {booking.concessions.length > 0 && <ul>{booking.concessions.map((item) => <li key={item.ConcessionID}>{item.Name} × {item.quantity}</li>)}</ul>}
        {appliedDiscount && <p>Promo ({appliedDiscount.code}): -${discountAmount.toFixed(2)}</p>}
        <div className="summary-total"><span>Total</span><strong>${payableTotal.toFixed(2)}</strong></div>
        <div className="checkout-qr">
          <div className="checkout-qr-heading">
            <span>KHQR Payment</span>
            <small>Scan to pay</small>
          </div>
          <img src="/khqr-payment.png" alt="KHQR payment QR code" />
          <p>Scan this QR code before confirming your booking.</p>
        </div>
      </aside>
    </section>
  );
}
