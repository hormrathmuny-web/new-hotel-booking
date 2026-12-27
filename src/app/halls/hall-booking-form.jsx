"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import styles from "./halls.module.css";
import { cancelHallRequest, createHallRequest } from "@/services/hall-service";
import { firstErrorMessage } from "@/lib/api";
import GuestContactFields from "@/components/booking/guest-contact-fields";
import { CustomerAccess } from "@/components/auth/customer-auth";
import { getGuestContactErrors, validateGuestContact } from "@/lib/guest-contact";

const currency = (value) => "$" + Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
const today = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
};

export default function HallBookingForm({ catalog, loadError }) {
  const router = useRouter();
  const { venues, equipment: equipmentOptions, catering: cateringOptions, packages, eventTypes, seating: seatingOptions, depositPercent } = catalog;
  const [venueId, setVenueId] = useState(venues[0]?.id ?? "");
  const [eventType, setEventType] = useState(eventTypes[0] ?? "");
  const [eventDate, setEventDate] = useState("");
  const [startTime, setStartTime] = useState("10:00");
  const [duration, setDuration] = useState(4);
  const [guests, setGuests] = useState(40);
  const [seating, setSeating] = useState(seatingOptions[0] ?? "");
  const [equipment, setEquipment] = useState([]);
  const [cateringId, setCateringId] = useState(cateringOptions[0]?.id ?? "");
  const [packageId, setPackageId] = useState(packages[0]?.id ?? "");
  const [requestType, setRequestType] = useState("quote");
  const [notes, setNotes] = useState("");
  const [guestContact, setGuestContact] = useState({ name: "", email: "", phone: "" });
  const [contactErrors, setContactErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [request, setRequest] = useState(null);
  const venue = venues.find((item) => item.id === venueId) || venues[0] || null;
  const catering = cateringOptions.find((item) => item.id === cateringId) || cateringOptions[0] || null;
  const selectedPackage = packages.find((item) => item.id === packageId) || packages[0] || null;
  const estimate = useMemo(() => {
    const hall = (venue?.hourlyRate || 0) * Number(duration);
    const equipmentTotal = equipmentOptions.filter((item) => equipment.includes(item.id)).reduce((sum, item) => sum + item.price, 0);
    const cateringTotal = (catering?.pricePerGuest || 0) * Number(guests);
    const total = hall + equipmentTotal + cateringTotal + (selectedPackage?.price || 0);
    return { hall, equipmentTotal, cateringTotal, total, deposit: total * depositPercent / 100 };
  }, [venue, duration, equipment, equipmentOptions, catering, guests, selectedPackage, depositPercent]);

  function toggleEquipment(id) {
    setEquipment((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  async function submit(event) {
    event.preventDefault();
    const invalidContact = validateGuestContact(guestContact);
    setContactErrors(invalidContact);
    if (Object.keys(invalidContact).length > 0) return;
    if (!venue) return setError("Choose a venue before sending your request.");
    if (!eventDate || eventDate < today()) return setError("Choose an event date from today onwards.");
    if (!guests || Number(guests) > venue.capacity) return setError("Guest count must be within this venue's capacity.");

    setError("");
    setSubmitting(true);
    try {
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
    }
  }

  async function withdraw() {
    try {
      await cancelHallRequest(request.reference);
      setRequest(null);
    } catch (requestError) {
      setError(firstErrorMessage(requestError, "The request could not be withdrawn."));
    }
  }

  if (loadError) return (
    <main className={styles.page}>

      <section className={styles.confirmation}>
        <p className={styles.eyebrow}>EVENTS</p>
        <h1>We couldn’t load our event spaces.</h1>
        <p>Please refresh the page or try again shortly.</p>
      </section>
    </main>
  );

  if (request) return (
    <main className={styles.page}>

      <section className={styles.confirmation}>
        <p className={styles.eyebrow}>REQUEST RECEIVED · {request.reference}</p>
        <h1>{request.type === "quote" ? "Your event is taking shape." : "Your booking request is in."}</h1>
        <p>We’ve saved your request for {request.eventDate} at {request.venue}. The hotel team needs to confirm availability, final package pricing and any deposit before your event is booked.</p>
        <div className={styles.confirmDetails}><span>{request.eventType} · {request.guests} guests</span><strong>Estimated total {currency(request.estimate.total)}</strong><span>Indicative deposit ({depositPercent}%) {currency(request.estimate.deposit)}</span></div>
        <button className={styles.secondaryButton} type="button" onClick={withdraw}>Withdraw request</button>
        {error && <p className={styles.error} role="alert">{error}</p>}
      </section>
    </main>
  );

  return (
    <CustomerAccess service="hall booking">
    <main className={styles.page}>

      <section className={styles.hero}>
        <div className={styles.heroImage} />
        <div className={styles.heroShade} />
        <div className={styles.heroCopy}><p className={styles.eyebrow}>GATHER WELL · CELEBRATE BEAUTIFULLY</p><h1>Make room<br />for <em>something special.</em></h1><p>From a thoughtful meeting to a once-in-a-lifetime celebration, find a setting that brings everyone together.</p><a href="#event-planner" className={styles.heroLink}>Plan Event <span>↓</span></a></div>
      </section>
      <section className={styles.intro}><p className={styles.eyebrow}>EVENTS AT THE HOTEL</p><h2>Spaces for every<br /><em>kind of gathering.</em></h2><p>Tell us what you’re planning. We’ll help shape the room, the details and the experience around it.</p></section>
      {venues.length === 0 && <p className={styles.error} role="alert">Event spaces will appear here once the hotel team adds them.</p>}
      <section className={styles.venueGrid} aria-label="Event venues">
        {venues.map((item) => <article className={styles.venueCard} key={item.id}>
          <div className={styles.venuePhoto} style={{ backgroundImage: "url(" + item.image + ")" }} />
          <div className={styles.venueInfo}><p className={styles.eyebrow}>{item.capacity} GUESTS · FROM {currency(item.hourlyRate)}/HR</p><h3>{item.name}</h3><p>{item.description}</p><button type="button" onClick={() => { setVenueId(item.id); setGuests((count) => Math.min(Number(count), item.capacity)); document.getElementById("event-planner")?.scrollIntoView({ behavior: "smooth" }); }}>Choose this hall <span>↗</span></button></div>
        </article>)}
      </section>
      <section className={styles.planner} id="event-planner">
        <div className={styles.plannerIntro}><p className={styles.eyebrow}>START PLANNING</p><h2>Your event,<br /><em>your way.</em></h2><p>Share a few details for an initial estimate. Our team will follow up to discuss availability and tailor the final proposal.</p><div className={styles.note}>Rates and package costs shown here come from the hotel&apos;s saved event settings. Final pricing and availability are confirmed by the hotel.</div></div>
        <form className={styles.form} onSubmit={submit}>
          <GuestContactFields value={guestContact} onChange={setGuestContact} errors={contactErrors} onErrorChange={(key, value) => setContactErrors((current) => ({ ...current, [key]: value }))} />
          <div className={styles.formHeading}><span>01 / EVENT DETAILS</span><span>02 / YOUR SETUP</span></div>
          <div className={styles.fieldGrid}>
            <label>Event type<select required value={eventType} onChange={(e) => setEventType(e.target.value)} disabled={eventTypes.length === 0}><option value="">{eventTypes.length === 0 ? "No event types available" : "Choose an event type"}</option>{eventTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
            <label>Venue<select required value={venueId} onChange={(e) => { const next = venues.find((item) => item.id === Number(e.target.value)); if (!next) return; setVenueId(next.id); setGuests((count) => Math.min(Number(count), next.capacity)); }} disabled={venues.length === 0}>{venues.length === 0 && <option value="">No venues available</option>}{venues.map((item) => <option value={item.id} key={item.id}>{item.name} · up to {item.capacity}</option>)}</select></label>
            <label>Event date<input type="date" min={today()} required value={eventDate} onChange={(e) => setEventDate(e.target.value)} /></label>
            <label>Start time<input type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} /></label>
            <label>Duration<select value={duration} onChange={(e) => setDuration(e.target.value)}>{[2, 3, 4, 5, 6, 8, 10, 12].map((hours) => <option value={hours} key={hours}>{hours} hours</option>)}</select></label>
            <label>Number of guests<input type="number" min="1" max={venue?.capacity || undefined} required value={guests} onChange={(e) => setGuests(e.target.value)} /><small>{venue ? "Capacity up to " + venue.capacity + " guests" : "Choose a venue to see its capacity"}</small></label>
            <label>Seating arrangement<select required value={seating} onChange={(e) => setSeating(e.target.value)} disabled={seatingOptions.length === 0}><option value="">{seatingOptions.length === 0 ? "No seating options available" : "Choose a seating arrangement"}</option>{seatingOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Catering<select required value={cateringId} onChange={(e) => setCateringId(Number(e.target.value))} disabled={cateringOptions.length === 0}><option value="">{cateringOptions.length === 0 ? "No catering options available" : "Choose catering"}</option>{cateringOptions.map((item) => <option value={item.id} key={item.id}>{item.name}{item.pricePerGuest ? " · " + currency(item.pricePerGuest) + "/guest" : ""}</option>)}</select></label>
          </div>
          <fieldset className={styles.equipment}><legend>Equipment and event details</legend><div>{equipmentOptions.map((item) => <label key={item.id}><input type="checkbox" checked={equipment.includes(item.id)} onChange={() => toggleEquipment(item.id)} /><span>{item.name}</span><small>+{currency(item.price)}</small></label>)}</div>{equipmentOptions.length === 0 && <p>No equipment options are currently available.</p>}</fieldset>
          <div className={styles.fieldGrid}><label>Package<select required value={packageId} onChange={(e) => setPackageId(Number(e.target.value))} disabled={packages.length === 0}><option value="">{packages.length === 0 ? "No packages available" : "Choose a package"}</option>{packages.map((item) => <option value={item.id} key={item.id}>{item.name}{item.price ? " · " + currency(item.price) : ""}</option>)}</select></label><label className={styles.notesField}>Special requests<textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Dietary needs, room setup, or anything else we should know" /></label></div>
          <fieldset className={styles.requestOptions}><legend>What would you like to do?</legend><label><input type="radio" name="requestType" checked={requestType === "quote"} onChange={() => setRequestType("quote")} /><span><strong>Request a quotation</strong><small>Get a tailored proposal from our events team.</small></span></label><label><input type="radio" name="requestType" checked={requestType === "booking"} onChange={() => setRequestType("booking")} /><span><strong>Request a booking</strong><small>Ask us to check the date and hold the space.</small></span></label></fieldset>
          <div className={styles.estimate}><div><span>Hall · {duration} hours</span><strong>{currency(estimate.hall)}</strong></div><div><span>Equipment</span><strong>{currency(estimate.equipmentTotal)}</strong></div><div><span>Catering · {guests || 0} guests</span><strong>{currency(estimate.cateringTotal)}</strong></div><div><span>Package</span><strong>{currency(selectedPackage?.price || 0)}</strong></div><div className={styles.total}><span>Estimated total</span><strong>{currency(estimate.total)}</strong></div><div className={styles.deposit}><span>Indicative deposit · {depositPercent}%</span><strong>{currency(estimate.deposit)}</strong></div><p>Estimate only. No payment is taken here; final terms are confirmed by the hotel.</p></div>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <button type="submit" className={styles.submitButton} disabled={submitting || !venue}>{submitting ? "Sending request…" : "Send Event Request"}<span>↗</span></button>
          <p className={styles.formFootnote}>Submitting saves a request to the hotel database for follow-up. Your event is not confirmed yet.</p>
        </form>
      </section>

    </main>
    </CustomerAccess>
  );
}
