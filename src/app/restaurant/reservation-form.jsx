"use client";

import Link from "next/link";
import { useState } from "react";
import {
  restaurantOccasions,
  restaurantPackages,
  restaurantPartyLimit,
  restaurantSeatings,
  restaurantTimeSlots,
} from "../../services/restaurant-service";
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

export default function ReservationForm() {
  const [guestName, setGuestName] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState(2);
  const [occasion, setOccasion] = useState(restaurantOccasions[0]);
  const [seating, setSeating] = useState(restaurantSeatings[0].value);
  const [packageRequest, setPackageRequest] = useState(restaurantPackages[0].value);
  const [dietaryNotes, setDietaryNotes] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [message, setMessage] = useState("");
  const [reservation, setReservation] = useState(null);

  function handleSubmit(event) {
    event.preventDefault();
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

    const request = {
      reference: "DIN-" + Date.now().toString(36).toUpperCase(),
      status: "requested",
      guestName,
      email,
      date,
      time,
      guests,
      tableSize: getTableSize(guests),
      occasion,
      seating,
      packageRequest,
      dietaryNotes,
      specialRequests,
    };

    try {
      const savedReservations = JSON.parse(
        localStorage.getItem("stayeasy.restaurant-reservations") || "[]",
      );
      localStorage.setItem(
        "stayeasy.restaurant-reservations",
        JSON.stringify([request, ...savedReservations]),
      );
    } catch {
      setMessage("Your browser could not save this reservation request. Please try again.");
      return;
    }
    setReservation(request);
    setMessage("");
  }

  function cancelReservation() {
    try {
      const savedReservations = JSON.parse(
        localStorage.getItem("stayeasy.restaurant-reservations") || "[]",
      );
      const updatedReservations = savedReservations.map((savedReservation) =>
        savedReservation.reference === reservation.reference
          ? { ...savedReservation, status: "cancelled" }
          : savedReservation,
      );
      localStorage.setItem(
        "stayeasy.restaurant-reservations",
        JSON.stringify(updatedReservations),
      );
      setReservation({ ...reservation, status: "cancelled" });
    } catch {
      setMessage("Your browser could not update this reservation.");
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/">stay<span>easy</span></Link>
        <Link className={styles.headerLink} href="/">Back to hotel <span aria-hidden="true">↗</span></Link>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroImage} role="img" aria-label="An elegant restaurant dining room" />
        <div className={styles.heroShade} />
        <div className={styles.heroCopy}>
          <p className={styles.kicker}>Gather around the table</p>
          <h1>Good food.<br /><em>Good company.</em></h1>
          <p>Reserve a table for a relaxed meal, a special occasion, or an evening worth sharing.</p>
          <a href="#reservation-form" className={styles.heroLink}>Make a reservation <span aria-hidden="true">↓</span></a>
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
              <div><dt>Seating</dt><dd>{restaurantSeatings.find((item) => item.value === reservation.seating)?.label}</dd></div>
              {reservation.packageRequest !== "none" && (
                <div><dt>Menu/package</dt><dd>{restaurantPackages.find((item) => item.value === reservation.packageRequest)?.label}</dd></div>
              )}
            </dl>
            {reservation.status !== "cancelled" && (
              <button className={styles.cancelButton} type="button" onClick={cancelReservation}>Cancel this request</button>
            )}
            <p className={styles.demoNote}>This request is saved in this browser. The restaurant team must confirm the table and any menu or package requests.</p>
            <button className={styles.newRequest} type="button" onClick={() => setReservation(null)}>Make another reservation</button>
          </section>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit}>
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
                <select required value={time} onChange={(event) => setTime(event.target.value)}>
                  <option value="">Select a time</option>
                  {restaurantTimeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                </select>
              </label>
              <label>
                Number of guests
                <select value={guests} onChange={(event) => setGuests(Number(event.target.value))}>
                  {Array.from({ length: restaurantPartyLimit }, (_, index) => index + 1).map((count) => (
                    <option key={count} value={count}>{count} {count === 1 ? "guest" : "guests"}</option>
                  ))}
                </select>
              </label>
              <label>
                Occasion
                <select value={occasion} onChange={(event) => setOccasion(event.target.value)}>
                  {restaurantOccasions.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <label>
                Seating preference
                <select value={seating} onChange={(event) => setSeating(event.target.value)}>
                  {restaurantSeatings.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </label>
              <label>
                Menu or event package
                <select value={packageRequest} onChange={(event) => setPackageRequest(event.target.value)}>
                  {restaurantPackages.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </label>
            </div>
            <p className={styles.tableHint}>Table size: seats up to {getTableSize(guests)} guests. Seating preferences and menu/package requests are subject to confirmation.</p>
            <div className={styles.fieldGrid}>
              <label>
                Your name
                <input autoComplete="name" required value={guestName} onChange={(event) => setGuestName(event.target.value)} />
              </label>
              <label>
                Email address
                <input autoComplete="email" required type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
              </label>
            </div>
            <label className={styles.fullField}>
              Dietary notes
              <textarea rows={3} value={dietaryNotes} onChange={(event) => setDietaryNotes(event.target.value)} placeholder="Allergies or dietary requirements" />
            </label>
            <label className={styles.fullField}>
              Special requests
              <textarea rows={3} value={specialRequests} onChange={(event) => setSpecialRequests(event.target.value)} placeholder="High chair, accessibility needs, or anything else we should know" />
            </label>
            <button className={styles.submitButton} type="submit">Request a table <span aria-hidden="true">→</span></button>
            {message && <p className={styles.message} role="alert">{message}</p>}
          </form>
        )}
      </section>

      <section className={styles.occasionStrip}>
        <p className={styles.kicker}>Whatever brings you together</p>
        <div><span>Birthday dinners</span><i /> <span>Anniversaries</span><i /> <span>Business meals</span><i /> <span>Family gatherings</span></div>
      </section>
      <footer className={styles.footer}>
        <Link className={styles.brand} href="/">stay<span>easy</span></Link>
        <span>Good things happen around the table.</span>
        <Link href="/#services">Explore the hotel <span aria-hidden="true">↗</span></Link>
      </footer>
    </main>
  );
}
