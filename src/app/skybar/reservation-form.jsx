"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./skybar.module.css";
import { cancelSkybarReservation, createSkybarReservation } from "@/services/skybar-service";
import { firstErrorMessage } from "@/lib/api";
import GuestContactFields from "@/components/booking/guest-contact-fields";
import { CustomerAccess } from "@/components/auth/customer-auth";
import { getGuestContactErrors, validateGuestContact } from "@/lib/guest-contact";

const money = (value) => "$" + Number(value || 0).toLocaleString("en-US");
function localToday() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

export default function SkybarReservationForm({ catalog, loadError }) {
  const router = useRouter();
  const { areas, occasions, seating: seatingOptions, openingTime, closingTime } = catalog;
  const [areaId, setAreaId] = useState(areas[0]?.id ?? "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("18:00");
  const [guests, setGuests] = useState(2);
  const [seating, setSeating] = useState(seatingOptions[0] || "");
  const [occasion, setOccasion] = useState(occasions[0] || "");
  const [requests, setRequests] = useState("");
  const [guestContact, setGuestContact] = useState({ name: "", email: "", phone: "" });
  const [contactErrors, setContactErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const area = areas.find((item) => item.id === areaId) || areas[0] || null;
  const hours = [];
  for (let hour = Number(openingTime.slice(0, 2)); hour <= Number(closingTime.slice(0, 2)); hour += 1) {
    hours.push(String(hour).padStart(2, "0") + ":00");
    if (hour < Number(closingTime.slice(0, 2))) hours.push(String(hour).padStart(2, "0") + ":30");
  }

  async function submit(event) {
    event.preventDefault();
    const nextContactErrors = validateGuestContact(guestContact);
    setContactErrors(nextContactErrors);
    if (Object.keys(nextContactErrors).length) return;
    if (!area) return setError("Choose a skybar area before sending your request.");
    if (!date || date < localToday()) return setError("Choose a reservation date from today onwards.");
    if (Number(guests) < 1 || Number(guests) > area.capacity) return setError("Guest count must be within the selected area's capacity.");

    setError("");
    setSubmitting(true);
    try {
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
    } finally {
      setSubmitting(false);
    }
  }

  async function cancelRequest() {
    try {
      await cancelSkybarReservation(confirmation.reference);
      setConfirmation(null);
      setError("");
    } catch (requestError) {
      setError(firstErrorMessage(requestError, "The reservation request could not be withdrawn."));
    }
  }

  if (loadError) return <main className={styles.page}>

    <section className={styles.confirmation}><p className={styles.eyebrow}>SKYBAR</p><h2>We couldn’t load the skybar details.</h2><p>Please refresh the page or try again shortly.</p></section>
  </main>;

  return <CustomerAccess service="skybar reservation"><main className={styles.page}>

    <section className={styles.hero}>
      <div className={styles.heroPhoto} /><div className={styles.heroShade} />
      <div className={styles.heroCopy}><p className={styles.eyebrow}>HIGH ABOVE THE EVERYDAY</p><h1>Meet me<br />at <em>the rooftop.</em></h1><p>Golden-hour cocktails, city lights and a table with a view. Make an evening of it at the rooftop skybar.</p><a className={styles.heroLink} href="#reservation">Reserve a Table <span>↓</span></a></div>
      <div className={styles.hours}><span>ROOFTOP HOURS</span><strong>{openingTime} — {closingTime}</strong><small>Daily · weather permitting</small></div>
    </section>
    {confirmation ? <section className={styles.confirmation}>
      <p className={styles.eyebrow}>REQUEST RECEIVED · {confirmation.reference}</p><h2>Your evening<br /><em>is on our radar.</em></h2>
      <p>We’ve received your request for {confirmation.date} at {confirmation.time}, for {confirmation.guests} guests at {confirmation.area}. The skybar team will confirm availability and any applicable minimum spend or deposit.</p>
      <div className={styles.confirmDetails}><strong>{confirmation.area}</strong><span>{confirmation.occasion} · {confirmation.seating}</span><span>{confirmation.minimumSpend ? "Minimum spend " + money(confirmation.minimumSpend) : "No minimum spend"}</span><span>{confirmation.deposit ? "Deposit " + money(confirmation.deposit) : "No deposit"}</span></div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button className={styles.cancelButton} type="button" onClick={cancelRequest}>Withdraw reservation request</button>
    </section> : <>
      <section className={styles.intro}><p className={styles.eyebrow}>THE SKYBAR</p><h2>Find your<br /><em>place in the sky.</em></h2><p>Choose a table for two, gather your friends on the terrace, or make the night feel extra special in a private VIP area.</p></section>
      {areas.length === 0 && <p className={styles.error} role="alert">Skybar areas will appear here once the hotel team adds them.</p>}
      <section className={styles.areas} aria-label="Skybar seating areas">{areas.map((item) => <article className={styles.areaCard} key={item.id}>
        <div className={styles.areaPhoto} style={{ backgroundImage: "url(" + item.image + ")", backgroundPosition: "center" }} />
        <div className={styles.areaText}><p className={styles.eyebrow}>{item.style} · UP TO {item.capacity}</p><h3>{item.name}</h3><p>{item.minimumSpend ? "Minimum spend " + money(item.minimumSpend) : "No minimum spend"}{item.deposit ? " · Deposit " + money(item.deposit) : ""}</p><button type="button" onClick={() => { setAreaId(item.id); setGuests((count) => Math.min(Number(count), item.capacity)); document.getElementById("reservation")?.scrollIntoView({ behavior: "smooth" }); }}>Choose this area <span>↗</span></button></div>
      </article>)}</section>
      <section id="reservation" className={styles.reservation}>
        <div className={styles.reservationIntro}><p className={styles.eyebrow}>MAKE IT YOUR EVENING</p><h2>Save a seat<br /><em>with a view.</em></h2><p>Send a reservation request and we’ll get back to you to confirm the details.</p><div className={styles.smallNote}>Availability and outdoor seating depend on hotel confirmation and weather.</div></div>
        <form className={styles.form} onSubmit={submit}>
          <GuestContactFields value={guestContact} onChange={setGuestContact} errors={contactErrors} onErrorChange={(key, message) => setContactErrors((current) => ({ ...current, [key]: message }))} />
          <p className={styles.formEyebrow}>RESERVATION DETAILS <span>01 / 02</span></p>
          <div className={styles.fields}>
            <label>Reservation date<input type="date" required min={localToday()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label>Time<select value={time} onChange={(e) => setTime(e.target.value)}>{hours.map((item) => <option key={item}>{item}</option>)}</select><small>Between {openingTime} and {closingTime}</small></label>
            <label>Number of guests<input type="number" min="1" max={area?.capacity || undefined} required value={guests} onChange={(e) => setGuests(e.target.value)} /><small>{area ? "Selected area fits up to " + area.capacity : "Choose an area to see its capacity"}</small></label>
            <label>Table or area<select required value={areaId} onChange={(e) => { const next = areas.find((item) => item.id === Number(e.target.value)); if (!next) return; setAreaId(next.id); setGuests((count) => Math.min(Number(count), next.capacity)); }} disabled={areas.length === 0}>{areas.length === 0 && <option value="">No areas available</option>}{areas.map((item) => <option value={item.id} key={item.id}>{item.name} · up to {item.capacity}</option>)}</select></label>
            <label>Seating preference<select required value={seating} onChange={(e) => setSeating(e.target.value)} disabled={seatingOptions.length === 0}>{seatingOptions.length === 0 && <option value="">No seating options available</option>}{seatingOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Occasion<select required value={occasion} onChange={(e) => setOccasion(e.target.value)} disabled={occasions.length === 0}>{occasions.length === 0 && <option value="">No occasions available</option>}{occasions.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className={styles.fullField}>Birthday or special requests<textarea rows="4" value={requests} onChange={(e) => setRequests(e.target.value)} placeholder="Add a celebration note, accessibility request, or anything we should know" /></label>
          </div>
          <div className={styles.terms}><div><span>Minimum spend</span><strong>{area?.minimumSpend ? money(area.minimumSpend) : "None"}</strong></div><div><span>Deposit</span><strong>{area?.deposit ? money(area.deposit) : "None"}</strong></div><p>The hotel confirms any required spend or deposit before the reservation is accepted.</p></div>
          {error && <p className={styles.error} role="alert">{error}</p>}
        <button type="submit" className={styles.submit} disabled={submitting || !area}>{submitting ? "Sending request…" : "Request a Table"} <span>↗</span></button><p className={styles.formFootnote}>This request is not a confirmed reservation until the skybar team replies.</p>
        </form>
      </section>
    </>}

  </main></CustomerAccess>;
}
