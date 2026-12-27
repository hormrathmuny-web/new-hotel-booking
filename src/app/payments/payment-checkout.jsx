"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { BakongKHQR, khqrData, MerchantInfo } from "bakong-khqr";
import { createBookingPayment, verifyBookingPayment } from "@/services/payment-service";
import styles from "./payment.module.css";

export default function PaymentCheckout({ service, reference }) {
  const [currency, setCurrency] = useState("USD");
  const [payment, setPayment] = useState(null);
  const [qr, setQr] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const paymentId = payment?.id;
  const paymentStatus = payment?.status;

  async function beginPayment(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const result = await createBookingPayment(service, reference, currency);
      if (result.mode === "booking_only" && result.paymentRequired === false) {
        setPayment(result);
        setQr("");
        return;
      }
      const merchant = result.merchant;
      const info = new MerchantInfo(merchant.accountId, merchant.merchantName, merchant.merchantCity, merchant.merchantId, merchant.acquiringBank, {
        currency: result.currencyCode === 840 ? khqrData.currency.usd : khqrData.currency.khr,
        amount: result.amount,
        billNumber: result.reference,
        merchantCategoryCode: merchant.merchantCategoryCode,
        expirationTimestamp: result.qrExpirationTimestamp,
      });
      const response = new BakongKHQR().generateMerchant(info);
      if (!response?.data?.qr || !BakongKHQR.verify(response.data.qr)?.isValid) {
        throw new Error("The KHQR SDK could not create a valid merchant QR code.");
      }
      setPayment(result);
      setQr(response.data.qr);
    } catch (error) {
      setMessage(error.message || "Payment could not be started.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!paymentId || !qr || paymentStatus === "paid" || paymentStatus === "expired") return undefined;
    let active = true;
    const poll = async () => {
      try {
        const result = await verifyBookingPayment(paymentId, qr);
        if (!active) return;
        setPayment(result);
        if (result.status !== "paid") setMessage("Payment is still pending. This page checks with Bakong automatically.");
      } catch (error) {
        if (active) setMessage(error.message || "Payment verification is temporarily unavailable. Retrying shortly.");
      }
    };
    void poll();
    const timer = window.setInterval(poll, 4000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [paymentId, paymentStatus, qr]);

  if (!service || !reference) {
    return <main className={styles.shell}><section className={styles.panel}><h1>Booking reference required</h1><p>Open payment from a booking confirmation to continue.</p><Link href="/my-account#bookings">My bookings</Link></section></main>;
  }

  const statusLabel = payment?.status === "paid" ? "Payment Successful" : payment?.status === "expired" ? "Payment Expired" : payment?.status === "verification_required" ? "Payment Verification Required" : payment?.verificationStatus === "checking" ? "Payment Processing" : "Pending Payment";

  return <main className={styles.shell}>
    <section className={styles.panel}>
      <p className={styles.kicker}>{payment?.hotelName || "StayEasy"} · Secure KHQR payment</p>
      <h1>{payment?.mode === "booking_only" ? "Booking request received." : "Complete your booking payment."}</h1>
      <p>Booking reference <strong>{reference}</strong> · {service}</p>
      {!payment ? <form className={styles.form} onSubmit={beginPayment}>
        <label htmlFor="payment-currency">Payment currency</label>
        <select id="payment-currency" value={currency} onChange={(event) => setCurrency(event.target.value)}><option value="USD">USD</option><option value="KHR">KHR</option></select>
        <button disabled={busy}>{busy ? "Preparing secure payment…" : "Continue to KHQR payment"}</button>
      </form> : payment.mode === "booking_only" ? <div className={styles.success}><h2>Booking request saved</h2><p>Your booking is {payment.bookingStatus}. Payment is temporarily turned off, so no payment was collected. The existing approval process still applies.</p><p>We’ll contact you using the details on your booking.</p></div> : <div className={styles.checkout}>
        <div className={styles.summary}><span>Customer</span><strong>{payment.guestName}</strong><span>Payment reference</span><strong>{payment.reference}</strong>{Object.entries(payment.bookingDetails || {}).map(([key, value]) => <div className={styles.detail} key={key}><span>{key.replace(/[A-Z]/g, (letter) => ` ${letter}`).replace(/^./, (letter) => letter.toUpperCase())}</span><strong>{value}</strong></div>)}<span>Amount</span><strong>{payment.currency} {Number(payment.amount).toLocaleString()}</strong><span>Merchant</span><strong>{payment.merchant.merchantName}</strong><span>Status</span><strong>{statusLabel}</strong></div>
        {qr && ["pending", "processing"].includes(payment.status) && <div className={styles.qr}><QRCodeSVG value={qr} size={280} level="M" includeMargin /><p>Please scan this KHQR code using your supported banking application to complete your payment.</p><small>QR expires at {new Date(payment.expiresAt).toLocaleTimeString()}</small></div>}
        {payment.status === "expired" && <div className={styles.success}><h2>Payment Expired</h2><p>Return to your bookings and request a new payment QR.</p></div>}
        {payment.status === "paid" && <div className={styles.success}><h2>Payment Successful</h2><p>Bakong verified this payment. Your booking is {payment.bookingStatus}; payment does not replace Property Owner approval.</p></div>}
      </div>}
      {message && <p role="status" className={styles.message}>{message}</p>}
      <Link className={styles.back} href="/my-account#bookings">Return to my bookings</Link>
    </section>
  </main>;
}
