"use client";

<<<<<<< Updated upstream
import { useState } from "react";
import styles from "./skybar.module.css";
import { skybarAreas, skybarClosingTime, skybarOccasions, skybarOpeningTime, skybarSeating } from "@/services/skybar-service";
=======
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./skybar.module.css";
import { cancelSkybarReservation, createSkybarReservation } from "@/services/skybar-service";
import { firstErrorMessage } from "@/lib/api";
import GuestContactFields from "@/components/booking/guest-contact-fields";
import { CustomerAccess } from "@/components/auth/customer-auth";
import { getGuestContactErrors, validateGuestContact } from "@/lib/guest-contact";
>>>>>>> Stashed changes

const money = (value) => "$" + Number(value || 0).toLocaleString("en-US");
function localToday() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

<<<<<<< Updated upstream
export default function SkybarReservationForm() {
  const [areaId, setAreaId] = useState(skybarAreas[0].id);
=======
export default function SkybarReservationForm({ catalog, loadError }) {
  const router = useRouter();
  const { areas, occasions, seating: seatingOptions, openingTime, closingTime } = catalog;
  const [areaId, setAreaId] = useState(areas[0]?.id ?? "");
>>>>>>> Stashed changes
  const [date, setDate] = useState("");
  const [time, setTime] = useState("18:00");
  const [guests, setGuests] = useState(2);
  const [seating, setSeating] = useState("Skyline view");
  const [occasion, setOccasion] = useState(skybarOccasions[0]);
  const [requests, setRequests] = useState("");
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const area = skybarAreas.find((item) => item.id === areaId);
  const hours = [];
  for (let hour = Number(skybarOpeningTime.slice(0, 2)); hour <= Number(skybarClosingTime.slice(0, 2)); hour += 1) {
    hours.push(String(hour).padStart(2, "0") + ":00");
    if (hour < Number(skybarClosingTime.slice(0, 2))) hours.push(String(hour).padStart(2, "0") + ":30");
  }

  function submit(event) {
    event.preventDefault();
    if (!date || date < localToday()) return setError("Choose a reservation date from today onwards.");
    if (Number(guests) < 1 || Number(guests) > area.capacity) return setError("Guest count must be within the selected area's capacity.");
    setError("");
    const booking = {
      reference: "SKY-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      status: "reservation-requested",
      area: area.name,
      seating,
      date,
      time,
      guests: Number(guests),
      occasion,
      requests,
      minimumSpend: area.minimumSpend,
      deposit: area.deposit,
      createdAt: new Date().toISOString(),
    };
    try {
<<<<<<< Updated upstream
      const key = "stayease.skybar-reservations";
      const saved = JSON.parse(window.localStorage.getItem(key) || "[]");
      window.localStorage.setItem(key, JSON.stringify([booking, ...saved]));
      setConfirmation(booking);
    } catch {
      setError("Your browser could not save this request. Check your storage settings and try again.");
    }
  }

  function cancelRequest() {
    try {
      const key = "stayease.skybar-reservations";
      const saved = JSON.parse(window.localStorage.getItem(key) || "[]").map((item) => item.reference === confirmation.reference ? { ...item, status: "cancelled" } : item);
      window.localStorage.setItem(key, JSON.stringify(saved));
=======
      const saved = await createSkybarReservation({
        guestName: guestContact.name, email: guestContact.email, phone: guestContact.phone,
        areaId: area.id,
        date,
        time,
        guests: Number(guests),
        seating,
        occasion,
        requests,
      });
      router.push(`/payments?service=skybar&reference=${encodeURIComponent(saved.reference)}`);
    } catch (requestError) {
      setContactErrors(getGuestContactErrors(requestError));
      setError(firstErrorMessage(requestError, "Your reservation request could not be saved. Please try again."));
>>>>>>> Stashed changes
    } finally {
      setConfirmation(null);
    }
  }

<<<<<<< Updated upstream
  return <main className={styles.page}>
    <header className={styles.header}><a className={styles.brand} href="/">STAYEASE <span>HOTEL</span></a><a href="/" className={styles.headerLink}>BACK TO HOTEL</a></header>
=======
  if (loadError) return <main className={styles.page}>

    <section className={styles.confirmation}><p className={styles.eyebrow}>SKYBAR</p><h2>We couldn’t load the skybar details.</h2><p>Please refresh the page or try again shortly.</p></section>
  </main>;

  return <CustomerAccess service="skybar reservation"><main className={styles.page}>

>>>>>>> Stashed changes
    <section className={styles.hero}>
      <div className={styles.heroPhoto} /><div className={styles.heroShade} />
      <div className={styles.heroCopy}><p className={styles.eyebrow}>HIGH ABOVE THE EVERYDAY</p><h1>Meet me<br />at <em>the rooftop.</em></h1><p>Golden-hour cocktails, city lights and a table with a view. Make an evening of it at the StayEase Skybar.</p><a className={styles.heroLink} href="#reservation">FIND YOUR PLACE <span>↓</span></a></div>
      <div className={styles.hours}><span>ROOFTOP HOURS</span><strong>{skybarOpeningTime} — {skybarClosingTime}</strong><small>Daily · weather permitting</small></div>
    </section>
    {confirmation ? <section className={styles.confirmation}>
      <p className={styles.eyebrow}>REQUEST RECEIVED · {confirmation.reference}</p><h2>Your evening<br /><em>is on our radar.</em></h2>
      <p>We’ve received your request for {confirmation.date} at {confirmation.time}, for {confirmation.guests} guests at {confirmation.area}. The skybar team will confirm availability and any applicable minimum spend or deposit.</p>
      <div className={styles.confirmDetails}><strong>{confirmation.area}</strong><span>{confirmation.occasion} · {confirmation.seating}</span><span>{confirmation.minimumSpend ? "Sample minimum spend " + money(confirmation.minimumSpend) : "No sample minimum spend"}</span><span>{confirmation.deposit ? "Sample deposit " + money(confirmation.deposit) : "No sample deposit"}</span></div>
      <button className={styles.cancelButton} type="button" onClick={cancelRequest}>Withdraw reservation request</button>
    </section> : <>
      <section className={styles.intro}><p className={styles.eyebrow}>THE SKYBAR</p><h2>Find your<br /><em>place in the sky.</em></h2><p>Choose a table for two, gather your friends on the terrace, or make the night feel extra special in a private VIP area.</p></section>
      <section className={styles.areas} aria-label="Skybar seating areas">{skybarAreas.map((item, index) => <article className={styles.areaCard} key={item.id}>
        <div className={styles.areaPhoto} style={{ backgroundPosition: ["center", "65% center", "center", "80% center"][index] }} />
        <div className={styles.areaText}><p className={styles.eyebrow}>{item.style} · UP TO {item.capacity}</p><h3>{item.name}</h3><p>{item.minimumSpend ? "Sample minimum spend " + money(item.minimumSpend) : "No sample minimum spend"}{item.deposit ? " · Sample deposit " + money(item.deposit) : ""}</p><button type="button" onClick={() => { setAreaId(item.id); setGuests((count) => Math.min(count, item.capacity)); document.getElementById("reservation")?.scrollIntoView({ behavior: "smooth" }); }}>Choose this area <span>↗</span></button></div>
      </article>)}</section>
      <section id="reservation" className={styles.reservation}>
        <div className={styles.reservationIntro}><p className={styles.eyebrow}>MAKE IT YOUR EVENING</p><h2>Save a seat<br /><em>with a view.</em></h2><p>Send a reservation request and we’ll get back to you to confirm the details.</p><div className={styles.smallNote}>Minimum spend and deposit details shown are sample estimates. Final terms, availability and outdoor seating depend on hotel confirmation and weather.</div></div>
        <form className={styles.form} onSubmit={submit}>
          <p className={styles.formEyebrow}>RESERVATION DETAILS <span>01 / 02</span></p>
          <div className={styles.fields}>
            <label>Reservation date<input type="date" required min={localToday()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label>Time<select value={time} onChange={(e) => setTime(e.target.value)}>{hours.map((item) => <option key={item}>{item}</option>)}</select><small>Between {skybarOpeningTime} and {skybarClosingTime}</small></label>
            <label>Number of guests<input type="number" min="1" max={area.capacity} required value={guests} onChange={(e) => setGuests(e.target.value)} /><small>Selected area fits up to {area.capacity}</small></label>
            <label>Table or area<select value={areaId} onChange={(e) => { const next = skybarAreas.find((item) => item.id === e.target.value); setAreaId(next.id); setGuests((count) => Math.min(count, next.capacity)); }}>{skybarAreas.map((item) => <option value={item.id} key={item.id}>{item.name} · up to {item.capacity}</option>)}</select></label>
            <label>Seating preference<select value={seating} onChange={(e) => setSeating(e.target.value)}>{skybarSeating.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Occasion<select value={occasion} onChange={(e) => setOccasion(e.target.value)}>{skybarOccasions.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className={styles.fullField}>Birthday or special requests<textarea rows="4" value={requests} onChange={(e) => setRequests(e.target.value)} placeholder="Add a celebration note, accessibility request, or anything we should know" /></label>
          </div>
          <div className={styles.terms}><div><span>Sample minimum spend</span><strong>{area.minimumSpend ? money(area.minimumSpend) : "None"}</strong></div><div><span>Sample deposit</span><strong>{area.deposit ? money(area.deposit) : "None"}</strong></div><p>These are planning examples only. The hotel confirms any required spend or deposit before the reservation is accepted.</p></div>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <button type="submit" className={styles.submit}>Request this reservation <span>↗</span></button><p className={styles.formFootnote}>This request is not a confirmed reservation until the skybar team replies.</p>
        </form>
      </section>
    </>}
<<<<<<< Updated upstream
    <footer className={styles.footer}><a className={styles.brand} href="/">STAYEASE <span>HOTEL</span></a><span>Evenings look good from here.</span><a href="/">Return to homepage ↑</a></footer>
  </main>;
=======

  </main></CustomerAccess>;
>>>>>>> Stashed changes
}
