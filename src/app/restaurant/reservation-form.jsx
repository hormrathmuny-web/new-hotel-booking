"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cancelRestaurantReservation, createRestaurantReservation } from "../../services/restaurant-service";
import { firstErrorMessage } from "@/lib/api";
import GuestContactFields from "@/components/booking/guest-contact-fields";
import { CustomerAccess } from "@/components/auth/customer-auth";
import { getGuestContactErrors, validateGuestContact } from "@/lib/guest-contact";
import styles from "./restaurant.module.css";

function todayString() {
  const date = new Date();
  return date.getFullYear() + "-" +
    String(date.getMonth() + 1).padStart(2, "0") + "-" +
    String(date.getDate()).padStart(2, "0");
}

function getTableSize(guests) {
  const standardSizes = [2, 4, 6, 8, 10, 12];
  return standardSizes.find((size) => size >= guests) || guests;
}

export default function ReservationForm({ catalog, loadError }) {
  const router = useRouter();
  const { timeSlots, occasions, seatings, packages, partyLimit } = catalog;
  const [guestContact, setGuestContact] = useState({ name: "", email: "", phone: "" });
  const [contactErrors, setContactErrors] = useState({});
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState(2);
  const [occasion, setOccasion] = useState(occasions[0] || "");
  const [seating, setSeating] = useState(seatings[0]?.value || "");
  const [packageRequest, setPackageRequest] = useState(packages[0]?.value || "");
  const [dietaryNotes, setDietaryNotes] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reservation, setReservation] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const invalidContact = validateGuestContact(guestContact);
    setContactErrors(invalidContact);
    if (Object.keys(invalidContact).length > 0) return;
    if (date < todayString()) {
      setMessage("Choose today or a future date for your reservation.");
      return;
    }
    if (date === todayString()) {
      const now = new Date();
      const currentTime = String(now.getHours()).padStart(2, "0") + ":" +
        String(now.getMinutes()).padStart(2, "0");
      if (time <= currentTime) {
        setMessage("Choose a seating time that has not passed.");
        return;
      }
    }

    setMessage("");
    setSubmitting(true);
    try {
      const saved = await createRestaurantReservation({
        guestName: guestContact.name,
        email: guestContact.email,
        phone: guestContact.phone,
        date,
        time,
        guests,
        occasion,
        seating,
        packageRequest,
        dietaryNotes,
        specialRequests,
      });
      router.push(`/payments?service=restaurant&reference=${encodeURIComponent(saved.reference)}`);
    } catch (requestError) {
      setContactErrors(getGuestContactErrors(requestError));
      setMessage(firstErrorMessage(requestError, "Your reservation request could not be saved. Please try again."));
    } finally {
      setSubmitting(false);
    }
  }

  async function cancelReservation() {
    try {
      const updated = await cancelRestaurantReservation(reservation.reference);
      setReservation(updated);
      setMessage("");
    } catch (requestError) {
      setMessage(firstErrorMessage(requestError, "This reservation could not be updated."));
    }
  }

  if (loadError) return (
    <main className={styles.page}>

      <section className={styles.bookingSection}>
        <div className={styles.sectionIntro}><p className={styles.kicker}>Restaurant</p><h2>We couldn’t load our reservation times.</h2><p>Please refresh the page or try again shortly.</p></div>
      </section>
    </main>
  );

  return (
    <CustomerAccess service="restaurant reservation">
    <main className={styles.page}>


      <section className={styles.hero}>
        <div className={styles.heroImage} role="img" aria-label="An elegant restaurant dining room" />
        <div className={styles.heroShade} />
        <div className={styles.heroCopy}>
          <p className={styles.kicker}>Gather around the table</p>
          <h1>Good food.<br /><em>Good company.</em></h1>
          <p>Reserve a table for a relaxed meal, a special occasion, or an evening worth sharing.</p>
          <a href="#reservation-form" className={styles.heroLink}>Reserve a Table <span aria-hidden="true">↓</span></a>
        </div>
      </section>

      <section className={styles.bookingSection} id="reservation-form">
        <div className={styles.sectionIntro}>
          <p className={styles.kicker}>{reservation ? "Your reservation request" : "A place at the table"}</p>
          <h2>{reservation ? "Reservation details." : "Let’s make it a date."}</h2>
          <p>Tell us when you’d like to visit, who’s joining, and anything that would make the meal more comfortable.</p>
          <div className={styles.diningNote}>
            <span aria-hidden="true">✳</span>
            <p>Celebrations, business dinners, and family gatherings are all welcome.</p>
          </div>
        </div>

        {reservation ? (
          <section className={styles.confirmation} aria-live="polite">
            <p className={styles.kicker}>{reservation.status === "cancelled" ? "Request cancelled" : "Request received"}</p>
            <h3>{reservation.status === "cancelled" ? "Your table request has been cancelled." : "Thank you, " + reservation.guestName + "."}</h3>
            <div className={styles.reference}><span>Reference</span><strong>{reservation.reference}</strong></div>
            <dl className={styles.summary}>
              <div><dt>Date & time</dt><dd>{reservation.date} at {reservation.time}</dd></div>
              <div><dt>Party & table</dt><dd>{reservation.guests} guests · table for {reservation.tableSize}</dd></div>
              <div><dt>Occasion</dt><dd>{reservation.occasion}</dd></div>
              <div><dt>Seating</dt><dd>{reservation.seatingLabel || seatings.find((item) => item.value === reservation.seating)?.label}</dd></div>
              {reservation.packageRequest !== "none" && (
                <div><dt>Menu/package</dt><dd>{reservation.packageLabel || packages.find((item) => item.value === reservation.packageRequest)?.label}</dd></div>
              )}
            </dl>
            {reservation.status !== "cancelled" && (
              <button className={styles.cancelButton} type="button" onClick={cancelReservation}>Cancel this request</button>
            )}
            <p className={styles.demoNote}>This request is saved with the hotel. The restaurant team must confirm the table and any menu or package requests.</p>
            <button className={styles.newRequest} type="button" onClick={() => { setReservation(null); setMessage(""); }}>Make another reservation</button>
          </section>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit}>
            <GuestContactFields value={guestContact} onChange={setGuestContact} errors={contactErrors} onErrorChange={(key, value) => setContactErrors((current) => ({ ...current, [key]: value }))} />
            <div className={styles.formHeading}>
              <h3>Reservation details</h3>
              <span>Please complete the required fields</span>
            </div>
            <div className={styles.fieldGrid}>
              <label>
                Date
                <input required type="date" value={date} onChange={(event) => setDate(event.target.value)} />
              </label>
              <label>
                Seating time
                <select required value={time} onChange={(event) => setTime(event.target.value)} disabled={timeSlots.length === 0}>
                  <option value="">{timeSlots.length === 0 ? "No seating times available" : "Select a time"}</option>
                  {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                </select>
              </label>
              <label>
                Number of guests
                <select value={guests} onChange={(event) => setGuests(Number(event.target.value))}>
                  {Array.from({ length: partyLimit }, (_, index) => index + 1).map((count) => (
                    <option key={count} value={count}>{count} {count === 1 ? "guest" : "guests"}</option>
                  ))}
                </select>
              </label>
              <label>
                Occasion
                <select required value={occasion} onChange={(event) => setOccasion(event.target.value)} disabled={occasions.length === 0}>
                  {occasions.length === 0 && <option value="">No occasions available</option>}
                  {occasions.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <label>
                Seating preference
                <select required value={seating} onChange={(event) => setSeating(event.target.value)} disabled={seatings.length === 0}>
                  {seatings.length === 0 && <option value="">No seating options available</option>}
                  {seatings.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </label>
              <label>
                Menu or event package
                <select required value={packageRequest} onChange={(event) => setPackageRequest(event.target.value)} disabled={packages.length === 0}>
                  {packages.length === 0 && <option value="">No packages available</option>}
                  {packages.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </label>
            </div>
            <p className={styles.tableHint}>Table size: seats up to {getTableSize(guests)} guests. Seating preferences and menu/package requests are subject to confirmation.</p>
            <label className={styles.fullField}>
              Dietary notes
              <textarea rows={3} value={dietaryNotes} onChange={(event) => setDietaryNotes(event.target.value)} placeholder="Allergies or dietary requirements" />
            </label>
            <label className={styles.fullField}>
              Special requests
              <textarea rows={3} value={specialRequests} onChange={(event) => setSpecialRequests(event.target.value)} placeholder="High chair, accessibility needs, or anything else we should know" />
            </label>
            <button className={styles.submitButton} type="submit" disabled={submitting || timeSlots.length === 0}>{submitting ? "Sending request…" : "Request a Table"} <span aria-hidden="true">→</span></button>
            {message && <p className={styles.message} role="alert">{message}</p>}
          </form>
        )}
      </section>

      <section className={styles.occasionStrip}>
        <p className={styles.kicker}>Whatever brings you together</p>
        <div><span>Birthday dinners</span><i /> <span>Anniversaries</span><i /> <span>Business meals</span><i /> <span>Family gatherings</span></div>
      </section>

    </main>
    </CustomerAccess>
  );
}
