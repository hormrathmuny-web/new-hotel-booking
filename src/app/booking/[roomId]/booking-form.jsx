"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getRoomById } from "../../../services/room-service";
import styles from "../booking.module.css";

function getNightCount(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  return Math.round(
    (new Date(checkOut + "T00:00:00Z") - new Date(checkIn + "T00:00:00Z")) /
      (1000 * 60 * 60 * 24),
  );
}

function getToday() {
  const date = new Date();
  return date.getFullYear() + "-" +
    String(date.getMonth() + 1).padStart(2, "0") + "-" +
    String(date.getDate()).padStart(2, "0");
}

export default function BookingForm({ roomId, initialValues }) {
  const router = useRouter();
  const room = getRoomById(roomId);
  const initialAdults = Math.max(1, parseInt(initialValues.adults, 10) || 1);
  const initialChildren = Math.max(0, parseInt(initialValues.children, 10) || 0);
  const [guestName, setGuestName] = useState("");
  const [email, setEmail] = useState("");
  const [checkIn, setCheckIn] = useState(initialValues.checkIn);
  const [checkOut, setCheckOut] = useState(initialValues.checkOut);
  const [adults, setAdults] = useState(Math.min(room ? room.maxAdults : 1, initialAdults));
  const [children, setChildren] = useState(Math.min(room ? room.maxChildren : 0, initialChildren));
  const [message, setMessage] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const nights = getNightCount(checkIn, checkOut);

  if (!room) {
    return (
      <main className={styles.page}>
        <header className={styles.header}><Link className={styles.brand} href="/">stay<span>easy</span></Link></header>
        <section className={styles.intro}>
          <p className={styles.kicker}>Let’s find the right room</p>
          <h1>Room not<br /><em>found.</em></h1>
          <Link className={styles.submitButton} href="/rooms">Back to rooms <span aria-hidden="true">→</span></Link>
        </section>
      </main>
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (checkIn < getToday()) {
      setMessage("Choose a check-in date that is today or later.");
      return;
    }
    if (nights < 1) {
      setMessage("Choose a check-out date after your check-in date.");
      return;
    }

    const booking = {
      reference: "SE-" + Date.now().toString(36).toUpperCase(),
      status: "confirmed",
      roomId: room.id,
      roomName: room.name,
      guestName,
      email,
      checkIn,
      checkOut,
      adults,
      children,
      nights,
      total: room.price * nights,
    };

    try {
      const savedBookings = JSON.parse(localStorage.getItem("stayeasy.bookings") || "[]");
      const overlappingBookings = savedBookings.filter(
        (savedBooking) =>
          savedBooking.roomId === room.id &&
          savedBooking.status === "confirmed" &&
          savedBooking.checkIn < checkOut &&
          savedBooking.checkOut > checkIn,
      ).length;
      if (overlappingBookings >= room.inventory) {
        setMessage("This room is no longer available for those dates. Please choose another room or dates.");
        return;
      }
      localStorage.setItem("stayeasy.bookings", JSON.stringify([booking, ...savedBookings]));
      window.dispatchEvent(new Event("stayeasy-bookings-updated"));
    } catch {
      setMessage("Your browser could not save this booking. Please try again.");
      return;
    }
    setConfirmation(booking);
    setMessage("");
  }

  function cancelBooking() {
    try {
      const savedBookings = JSON.parse(localStorage.getItem("stayeasy.bookings") || "[]");
      const updatedBookings = savedBookings.map((booking) =>
        booking.reference === confirmation.reference
          ? { ...booking, status: "cancelled" }
          : booking,
      );
      localStorage.setItem("stayeasy.bookings", JSON.stringify(updatedBookings));
      window.dispatchEvent(new Event("stayeasy-bookings-updated"));
      setConfirmation({ ...confirmation, status: "cancelled" });
    } catch {
      setMessage("Your browser could not update this booking.");
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/">stay<span>easy</span></Link>
        <button className={styles.backLink} type="button" onClick={() => router.back()}>← Go back</button>
      </header>
      <div className={styles.bookingLayout}>
        <section className={styles.bookingIntro}>
          <p className={styles.kicker}>{confirmation ? "Reservation status" : "A room of your own"}</p>
          <h1>{confirmation ? <>Your stay<br /><em>is noted.</em></> : <>Let’s plan<br /><em>your stay.</em></>}</h1>
          <p>{confirmation ? "Keep your reference handy to manage this reservation." : "Share a few details and we’ll get your visit started."}</p>
          {!confirmation && <Link className={styles.backLink} href="/rooms">← Browse other rooms</Link>}
        </section>

        {confirmation ? (
          <section className={styles.confirmationPanel} aria-live="polite">
            <span className={styles.kicker}>{confirmation.status === "cancelled" ? "Booking cancelled" : "Booking request confirmed"}</span>
            <h2>{confirmation.status === "cancelled" ? "Your reservation is cancelled." : "Thank you, " + confirmation.guestName + "."}</h2>
            <div className={styles.confirmationReference}>
              <span>Reference</span><strong>{confirmation.reference}</strong>
            </div>
            <dl className={styles.confirmationDetails}>
              <div><dt>Room</dt><dd>{confirmation.roomName}</dd></div>
              <div><dt>Stay</dt><dd>{confirmation.checkIn} – {confirmation.checkOut} ({confirmation.nights} {confirmation.nights === 1 ? "night" : "nights"})</dd></div>
              <div><dt>Guests</dt><dd>{confirmation.adults} adults · {confirmation.children} children</dd></div>
              <div><dt>Total</dt><dd>{"$"}{confirmation.total}</dd></div>
            </dl>
            {confirmation.status !== "cancelled" && (
              <button className={styles.cancelButton} type="button" onClick={cancelBooking}>Cancel this booking</button>
            )}
            <p className={styles.demoNote}>This confirmation is saved in this browser. Connect a booking service to confirm inventory and manage reservations across devices.</p>
            <Link className={styles.backLink} href="/rooms">Browse more rooms</Link>
          </section>
        ) : (
          <section className={styles.formPanel}>
            <div className={styles.selectedRoom}>
              <div>
                <span className={styles.kicker}>Your room</span>
                <h2>{room.name}</h2>
              </div>
              <p className={styles.price}>{"$"}{room.price}<span> / night</span></p>
            </div>
            <form className={styles.form} onSubmit={handleSubmit}>
              <label>
                Full name
                <input autoComplete="name" name="guestName" onChange={(event) => setGuestName(event.target.value)} required value={guestName} />
              </label>
              <label>
                Email address
                <input autoComplete="email" name="email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
              </label>
              <div className={styles.fieldRow}>
                <label>
                  Check in
                  <input name="checkIn" onChange={(event) => setCheckIn(event.target.value)} required type="date" value={checkIn} />
                </label>
                <label>
                  Check out
                  <input min={checkIn || undefined} name="checkOut" onChange={(event) => setCheckOut(event.target.value)} required type="date" value={checkOut} />
                </label>
              </div>
              <div className={styles.fieldRow}>
                <label>
                  Adults
                  <select name="adults" onChange={(event) => setAdults(Number(event.target.value))} value={adults}>
                    {Array.from({ length: room.maxAdults }, (_, index) => index + 1).map((count) => (
                      <option key={count} value={count}>{count} {count === 1 ? "adult" : "adults"}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Children
                  <select name="children" onChange={(event) => setChildren(Number(event.target.value))} value={children}>
                    {Array.from({ length: room.maxChildren + 1 }, (_, index) => index).map((count) => (
                      <option key={count} value={count}>{count} {count === 1 ? "child" : "children"}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className={styles.total}>
                <span>{nights > 0 ? nights + (nights === 1 ? " night" : " nights") : "Choose your dates"}</span>
                <strong>{nights > 0 ? "$" + (nights * room.price) : "—"}</strong>
              </div>
              <button className={styles.submitButton} type="submit">Confirm booking <span aria-hidden="true">→</span></button>
              {message && <p className={styles.message} role="alert">{message}</p>}
            </form>
          </section>
        )}
      </div>
    </main>
  );
}
