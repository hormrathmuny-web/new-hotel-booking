"use client";

<<<<<<< Updated upstream
import { useMemo, useState } from "react";
import styles from "./halls.module.css";
import { hallCatering, hallDepositPercent, hallEquipment, hallEventTypes, hallPackages, hallSeating, hallVenues } from "@/services/hall-service";
=======
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import styles from "./halls.module.css";
import { cancelHallRequest, createHallRequest } from "@/services/hall-service";
import { firstErrorMessage } from "@/lib/api";
import GuestContactFields from "@/components/booking/guest-contact-fields";
import { CustomerAccess } from "@/components/auth/customer-auth";
import { getGuestContactErrors, validateGuestContact } from "@/lib/guest-contact";
>>>>>>> Stashed changes

const currency = (value) => "$" + Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
const today = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
};

<<<<<<< Updated upstream
export default function HallBookingForm() {
  const [venueId, setVenueId] = useState(hallVenues[0].id);
  const [eventType, setEventType] = useState(hallEventTypes[0]);
=======
export default function HallBookingForm({ catalog, loadError }) {
  const router = useRouter();
  const { venues, equipment: equipmentOptions, catering: cateringOptions, packages, eventTypes, seating: seatingOptions, depositPercent } = catalog;
  const [venueId, setVenueId] = useState(venues[0]?.id ?? "");
  const [eventType, setEventType] = useState(eventTypes[0] ?? "");
>>>>>>> Stashed changes
  const [eventDate, setEventDate] = useState("");
  const [startTime, setStartTime] = useState("10:00");
  const [duration, setDuration] = useState(4);
  const [guests, setGuests] = useState(40);
  const [seating, setSeating] = useState(hallSeating[0]);
  const [equipment, setEquipment] = useState([]);
  const [cateringId, setCateringId] = useState(hallCatering[0].id);
  const [packageId, setPackageId] = useState(hallPackages[0].id);
  const [requestType, setRequestType] = useState("quote");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [request, setRequest] = useState(null);
  const venue = hallVenues.find((item) => item.id === venueId);
  const catering = hallCatering.find((item) => item.id === cateringId);
  const selectedPackage = hallPackages.find((item) => item.id === packageId);
  const estimate = useMemo(() => {
    const hall = venue.hourlyRate * Number(duration);
    const equipmentTotal = hallEquipment.filter((item) => equipment.includes(item.id)).reduce((sum, item) => sum + item.price, 0);
    const cateringTotal = catering.pricePerGuest * Number(guests);
    const total = hall + equipmentTotal + cateringTotal + selectedPackage.price;
    return { hall, equipmentTotal, cateringTotal, total, deposit: total * hallDepositPercent / 100 };
  }, [venue, duration, equipment, catering, guests, selectedPackage]);

  function toggleEquipment(id) {
    setEquipment((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function submit(event) {
    event.preventDefault();
    if (!eventDate || eventDate < today()) return setError("Choose an event date from today onwards.");
    if (!guests || Number(guests) > venue.capacity) return setError("Guest count must be within this venue's capacity.");
    setError("");
    const saved = {
      reference: "EVT-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      type: requestType,
      status: requestType === "quote" ? "quote-requested" : "booking-requested",
      venue: venue.name,
      eventType,
      eventDate,
      startTime,
      duration: Number(duration),
      guests: Number(guests),
      seating,
      equipment: hallEquipment.filter((item) => equipment.includes(item.id)).map((item) => item.name),
      catering: catering.name,
      package: selectedPackage.name,
      estimate,
      notes,
      createdAt: new Date().toISOString(),
    };
    try {
<<<<<<< Updated upstream
      const key = "stayease.hall-requests";
      const existing = JSON.parse(window.localStorage.getItem(key) || "[]");
      window.localStorage.setItem(key, JSON.stringify([saved, ...existing]));
      setRequest(saved);
    } catch {
      setError("Your browser could not save this request. Please check your storage settings and try again.");
=======
      const saved = await createHallRequest({
        guestName: guestContact.name,
        email: guestContact.email,
        phone: guestContact.phone,
        requestType,
        venueId: venue.id,
        eventType,
        eventDate,
        startTime,
        duration: Number(duration),
        guests: Number(guests),
        seating,
        equipment,
        cateringId: Number(cateringId),
        packageId: Number(packageId),
        notes,
      });
      if (requestType === "booking") {
        router.push(`/payments?service=hall&reference=${encodeURIComponent(saved.reference)}`);
      } else {
        setRequest(saved);
      }
    } catch (requestError) {
      setContactErrors(getGuestContactErrors(requestError));
      setError(firstErrorMessage(requestError, "Your event request could not be saved. Please try again."));
    } finally {
      setSubmitting(false);
>>>>>>> Stashed changes
    }
  }

  function withdraw() {
    try {
      const key = "stayease.hall-requests";
      const items = JSON.parse(window.localStorage.getItem(key) || "[]").map((item) => item.reference === request.reference ? { ...item, status: "cancelled" } : item);
      window.localStorage.setItem(key, JSON.stringify(items));
    } finally {
      setRequest(null);
    }
  }

  if (request) return (
    <main className={styles.page}>
      <header className={styles.header}><a className={styles.brand} href="/">STAYEASE <span>HOTEL</span></a><a href="/" className={styles.headerLink}>BACK TO HOTEL</a></header>
      <section className={styles.confirmation}>
        <p className={styles.eyebrow}>REQUEST RECEIVED · {request.reference}</p>
        <h1>{request.type === "quote" ? "Your event is taking shape." : "Your booking request is in."}</h1>
        <p>We’ve saved your request for {request.eventDate} at {request.venue}. The hotel team needs to confirm availability, final package pricing and any deposit before your event is booked.</p>
        <div className={styles.confirmDetails}><span>{request.eventType} · {request.guests} guests</span><strong>Sample estimate {currency(request.estimate.total)}</strong><span>Indicative deposit ({hallDepositPercent}%) {currency(request.estimate.deposit)}</span></div>
        <button className={styles.secondaryButton} type="button" onClick={withdraw}>Withdraw request</button>
      </section>
    </main>
  );

  return (
    <CustomerAccess service="hall booking">
    <main className={styles.page}>
      <header className={styles.header}><a className={styles.brand} href="/">STAYEASE <span>HOTEL</span></a><a href="/" className={styles.headerLink}>BACK TO HOTEL</a></header>
      <section className={styles.hero}>
        <div className={styles.heroImage} />
        <div className={styles.heroShade} />
        <div className={styles.heroCopy}><p className={styles.eyebrow}>GATHER WELL · CELEBRATE BEAUTIFULLY</p><h1>Make room<br />for <em>something special.</em></h1><p>From a thoughtful meeting to a once-in-a-lifetime celebration, find a setting that brings everyone together.</p><a href="#event-planner" className={styles.heroLink}>PLAN YOUR EVENT <span>↓</span></a></div>
      </section>
      <section className={styles.intro}><p className={styles.eyebrow}>EVENTS AT STAYEASE</p><h2>Spaces for every<br /><em>kind of gathering.</em></h2><p>Tell us what you’re planning. We’ll help shape the room, the details and the experience around it.</p></section>
      <section className={styles.venueGrid} aria-label="Event venues">
        {hallVenues.map((item) => <article className={styles.venueCard} key={item.id}>
          <div className={styles.venuePhoto} style={{ backgroundImage: "url(" + item.image + ")" }} />
          <div className={styles.venueInfo}><p className={styles.eyebrow}>{item.capacity} GUESTS · FROM {currency(item.hourlyRate)}/HR</p><h3>{item.name}</h3><p>{item.description}</p><button type="button" onClick={() => { setVenueId(item.id); setGuests((count) => Math.min(count, item.capacity)); document.getElementById("event-planner")?.scrollIntoView({ behavior: "smooth" }); }}>Plan this event <span>↗</span></button></div>
        </article>)}
      </section>
      <section className={styles.planner} id="event-planner">
        <div className={styles.plannerIntro}><p className={styles.eyebrow}>START PLANNING</p><h2>Your event,<br /><em>your way.</em></h2><p>Share a few details for an initial estimate. Our team will follow up to discuss availability and tailor the final proposal.</p><div className={styles.note}>Rates and package costs below are sample estimates for planning. Final pricing and availability are confirmed by the hotel.</div></div>
        <form className={styles.form} onSubmit={submit}>
          <div className={styles.formHeading}><span>01 / EVENT DETAILS</span><span>02 / YOUR SETUP</span></div>
          <div className={styles.fieldGrid}>
            <label>Event type<select value={eventType} onChange={(e) => setEventType(e.target.value)}>{hallEventTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
            <label>Venue<select value={venueId} onChange={(e) => { const next = hallVenues.find((item) => item.id === e.target.value); setVenueId(next.id); setGuests((count) => Math.min(count, next.capacity)); }}>{hallVenues.map((item) => <option value={item.id} key={item.id}>{item.name} · up to {item.capacity}</option>)}</select></label>
            <label>Event date<input type="date" min={today()} required value={eventDate} onChange={(e) => setEventDate(e.target.value)} /></label>
            <label>Start time<input type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} /></label>
            <label>Duration<select value={duration} onChange={(e) => setDuration(e.target.value)}>{[2, 3, 4, 5, 6, 8, 10, 12].map((hours) => <option value={hours} key={hours}>{hours} hours</option>)}</select></label>
            <label>Number of guests<input type="number" min="1" max={venue.capacity} required value={guests} onChange={(e) => setGuests(e.target.value)} /><small>Capacity up to {venue.capacity} guests</small></label>
            <label>Seating arrangement<select value={seating} onChange={(e) => setSeating(e.target.value)}>{hallSeating.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Catering<select value={cateringId} onChange={(e) => setCateringId(e.target.value)}>{hallCatering.map((item) => <option value={item.id} key={item.id}>{item.name}{item.pricePerGuest ? " · " + currency(item.pricePerGuest) + "/guest" : ""}</option>)}</select></label>
          </div>
          <fieldset className={styles.equipment}><legend>Equipment and event details</legend><div>{hallEquipment.map((item) => <label key={item.id}><input type="checkbox" checked={equipment.includes(item.id)} onChange={() => toggleEquipment(item.id)} /><span>{item.name}</span><small>+{currency(item.price)}</small></label>)}</div></fieldset>
          <div className={styles.fieldGrid}><label>Package<select value={packageId} onChange={(e) => setPackageId(e.target.value)}>{hallPackages.map((item) => <option value={item.id} key={item.id}>{item.name}{item.price ? " · " + currency(item.price) : ""}</option>)}</select></label><label className={styles.notesField}>Special requests<textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Dietary needs, room setup, or anything else we should know" /></label></div>
          <fieldset className={styles.requestOptions}><legend>What would you like to do?</legend><label><input type="radio" name="requestType" checked={requestType === "quote"} onChange={() => setRequestType("quote")} /><span><strong>Request a quotation</strong><small>Get a tailored proposal from our events team.</small></span></label><label><input type="radio" name="requestType" checked={requestType === "booking"} onChange={() => setRequestType("booking")} /><span><strong>Request a booking</strong><small>Ask us to check the date and hold the space.</small></span></label></fieldset>
          <div className={styles.estimate}><div><span>Hall · {duration} hours</span><strong>{currency(estimate.hall)}</strong></div><div><span>Equipment</span><strong>{currency(estimate.equipmentTotal)}</strong></div><div><span>Catering · {guests || 0} guests</span><strong>{currency(estimate.cateringTotal)}</strong></div><div><span>Package</span><strong>{currency(selectedPackage.price)}</strong></div><div className={styles.total}><span>Sample estimate</span><strong>{currency(estimate.total)}</strong></div><div className={styles.deposit}><span>Indicative deposit · {hallDepositPercent}%</span><strong>{currency(estimate.deposit)}</strong></div><p>Estimate only. Deposit is not charged here; final terms are confirmed by the hotel.</p></div>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <button type="submit" className={styles.submitButton}>{requestType === "quote" ? "Request my quotation" : "Request this booking"}<span>↗</span></button>
          <p className={styles.formFootnote}>Submitting saves a request for hotel follow-up. Your event is not confirmed yet.</p>
        </form>
      </section>
      <footer className={styles.footer}><a className={styles.brand} href="/">STAYEASE <span>HOTEL</span></a><span>Thoughtful stays, thoughtfully hosted.</span><a href="/">Return to homepage ↑</a></footer>
    </main>
    </CustomerAccess>
  );
}
