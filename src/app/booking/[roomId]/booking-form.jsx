"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createBooking, getRoomById } from "../../../services/room-service";
import GuestContactFields from "@/components/booking/guest-contact-fields";
import { CustomerAccess } from "@/components/auth/customer-auth";
import { getGuestContactErrors, validateGuestContact } from "@/lib/guest-contact";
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
  const [room, setRoom] = useState(null);
  const [loadingRoom, setLoadingRoom] = useState(true);
  const initialAdults = Math.max(1, parseInt(initialValues.adults, 10) || 1);
  const initialChildren = Math.max(0, parseInt(initialValues.children, 10) || 0);
  const [guestContact, setGuestContact] = useState({ name: "", email: "", phone: "" });
  const [contactErrors, setContactErrors] = useState({});
  const [checkIn, setCheckIn] = useState(initialValues.checkIn);
  const [checkOut, setCheckOut] = useState(initialValues.checkOut);
  const [adults, setAdults] = useState(Math.min(4, initialAdults));
  const [children, setChildren] = useState(Math.min(4, initialChildren));
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const nights = getNightCount(checkIn, checkOut);

  useEffect(() => {
    let active = true;
    getRoomById(roomId)
      .then((data) => { if (active) setRoom(data); })
      .catch(() => { if (active) setMessage("We couldn’t load this room right now. Please try again shortly."); })
      .finally(() => { if (active) setLoadingRoom(false); });
    return () => { active = false; };
  }, [roomId]);

  if (!room) {
    if (loadingRoom) return <main className={styles.page}><p>Loading room…</p></main>;
    return (
      <main className={styles.page}>

        <section className={styles.intro}>
          <p className={styles.kicker}>Let’s find the right room</p>
          <h1>Room not<br /><em>found.</em></h1>
          <Link className={styles.submitButton} href="/rooms">Back to rooms <span aria-hidden="true">→</span></Link>
        </section>
      </main>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const invalidContact = validateGuestContact(guestContact);
    setContactErrors(invalidContact);
    if (Object.keys(invalidContact).length > 0) return;
    if (checkIn < getToday()) {
      setMessage("Choose a check-in date that is today or later.");
      return;
    }
    if (nights < 1) {
      setMessage("Choose a check-out date after your check-in date.");
      return;
    }

    setSubmitting(true);
    try {
      const booking = await createBooking({ roomId: room.id, guestName: guestContact.name, email: guestContact.email, phone: guestContact.phone, checkIn, checkOut, adults, children });
      router.push(`/payments?service=rooms&reference=${encodeURIComponent(booking.reference)}`);
    } catch (error) {
      setContactErrors(getGuestContactErrors(error));
      setMessage(error.details?.roomId?.[0] || error.message || "The booking could not be saved. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <CustomerAccess service="room booking">
    <main className={styles.page}>

      <div className={styles.bookingLayout}>
        <section className={styles.bookingIntro}>
          <p className={styles.kicker}>{confirmation ? "Reservation status" : "A room of your own"}</p>
          <h1>{confirmation ? <>Your stay<br /><em>is noted.</em></> : <>Let’s plan<br /><em>your stay.</em></>}</h1>
          <p>{confirmation ? "Keep your reference handy to manage this reservation." : "Share a few details and we’ll get your visit started."}</p>
          {!confirmation && <Link className={styles.backLink} href="/rooms">← Browse other rooms</Link>}
        </section>

        {confirmation ? (
          <section className={styles.confirmationPanel} aria-live="polite">
            <span className={styles.kicker}>Booking confirmed</span>
            <h2>{"Thank you, " + confirmation.guestName + "."}</h2>
            <div className={styles.confirmationReference}>
              <span>Reference</span><strong>{confirmation.reference}</strong>
            </div>
            <dl className={styles.confirmationDetails}>
              <div><dt>Room</dt><dd>{confirmation.roomName}</dd></div>
              <div><dt>Stay</dt><dd>{confirmation.checkIn} – {confirmation.checkOut} ({confirmation.nights} {confirmation.nights === 1 ? "night" : "nights"})</dd></div>
              <div><dt>Guests</dt><dd>{confirmation.adults} adults · {confirmation.children} children</dd></div>
              <div><dt>Total</dt><dd>{"$"}{confirmation.total}</dd></div>
            </dl>
            <p>Your reservation has been saved by the hotel booking service.</p>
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
              <GuestContactFields value={guestContact} onChange={setGuestContact} errors={contactErrors} onErrorChange={(key, value) => setContactErrors((current) => ({ ...current, [key]: value }))} />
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
              <button className={styles.submitButton} type="submit" disabled={submitting}>{submitting ? "Sending..." : "Confirm Booking"}</button>
              {message && <p className={styles.message} role="alert">{message}</p>}
            </form>
          </section>
        )}
      </div>
    </main>
    </CustomerAccess>
  );
}
