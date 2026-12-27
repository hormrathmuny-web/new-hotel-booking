"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./attractions.module.css";
import { cancelConciergeInquiry, createConciergeInquiry } from "@/services/attraction-service";
import { firstErrorMessage } from "@/lib/api";
import GuestContactFields from "@/components/booking/guest-contact-fields";
import { getGuestContactErrors, validateGuestContact } from "@/lib/guest-contact";

function todayLocal() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

export default function AttractionsPageContent({ attractions, activities, hotelMapQuery, heroImage, loadError }) {
  const [attractionName, setAttractionName] = useState(attractions[0]?.name || "");
  const [activity, setActivity] = useState(activities[0] || "");
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(2);
  const [guestContact, setGuestContact] = useState({ name: "", email: "", phone: "" });
  const [contactErrors, setContactErrors] = useState({});
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  function directions(item) {
    const url = new URL("https://www.google.com/maps/dir/");
    url.searchParams.set("api", "1");
    url.searchParams.set("origin", hotelMapQuery);
    url.searchParams.set("destination", item.mapQuery);
    return url.toString();
  }

  async function submit(event) {
    event.preventDefault();
    const nextContactErrors = validateGuestContact(guestContact);
    setContactErrors(nextContactErrors);
    if (Object.keys(nextContactErrors).length) return;
    const attraction = attractions.find((item) => item.name === attractionName);
    if (!attraction) {
      setError("Choose a place to visit.");
      return;
    }
    if (!activity) {
      setError("Choose the kind of help you need.");
      return;
    }
    if (date && date < todayLocal()) {
      setError("Choose today or a future date for your inquiry.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const saved = await createConciergeInquiry({
        attractionId: attraction.id,
        activity,
        date,
        guests: Number(guests),
        guestName: guestContact.name, email: guestContact.email, phone: guestContact.phone,
        notes,
      });
      setConfirmation(saved);
    } catch (requestError) {
      setContactErrors(getGuestContactErrors(requestError));
      setError(firstErrorMessage(requestError, "Your inquiry could not be saved. Please try again."));
    } finally {
      setSubmitting(false);
    }
  }

  async function withdraw() {
    try {
      await cancelConciergeInquiry(confirmation.reference);
      setConfirmation(null);
    } catch (requestError) {
      setError(firstErrorMessage(requestError, "The inquiry could not be withdrawn."));
    }
  }

  return <main className={styles.page}>

    <section className={styles.hero}>
      <div className={styles.heroImage} style={heroImage ? { backgroundImage: `url("${heroImage}")` } : undefined} /><div className={styles.heroShade} />
      <div className={styles.heroCopy}><p className={styles.eyebrow}>GO A LITTLE FURTHER</p><h1>Out here,<br />there’s <em>more to see.</em></h1><p>Find a new favorite around the corner. From local culture to a quiet walk, let the concierge help you make a day of it.</p><a className={styles.heroLink} href="#discover">Explore Nearby <span>↓</span></a></div>
    </section>
    <section className={styles.intro} id="discover"><p className={styles.eyebrow}>AROUND THE HOTEL</p><h2>Local places.<br /><em>Lasting memories.</em></h2><p>Explore our hand-picked guide to the area. Ask our team for current directions, opening details and transport advice before you head out.</p></section>
    {loadError && <p className={styles.error} role="alert">Nearby places could not be loaded. Please refresh the page or try again shortly.</p>}
    {!loadError && attractions.length === 0 && <p className={styles.sampleNotice}>Nearby places will appear here once the hotel team adds them.</p>}
    {attractions.length > 0 && <section className={styles.attractionGrid} aria-label="Nearby attractions">
      {attractions.map((item, index) => <article className={styles.card} id={"place-" + (index + 1)} key={item.id}>
        <div className={styles.cardImage} style={{ backgroundImage: "url(" + item.image + ")" }}><span>{String(index + 1).padStart(2, "0")}</span></div>
        <div className={styles.cardBody}><p className={styles.eyebrow}>{item.category}</p><h3>{item.name}</h3><p className={styles.description}>{item.description}</p>
          <div className={styles.facts}><div><span>FROM THE HOTEL</span><strong>{item.distance} · {item.travelTime}</strong></div><div><span>OPENING HOURS</span><strong>{item.hours}</strong></div></div>
          <p className={styles.tip}><strong>Local tip</strong> {item.tip}</p>
          <a className={styles.mapLink} href={directions(item)} target="_blank" rel="noreferrer">Get Directions <span>↗</span></a>
        </div>
      </article>)}
    </section>}
    <section className={styles.explore}>
      <div className={styles.exploreIntro}><p className={styles.eyebrow}>YOUR DAY, TAKEN CARE OF</p><h2>Let us help<br />you <em>get there.</em></h2><p>Interested in a guide, a driver or a transfer? Send an inquiry and our concierge will get back to you with options.</p><div className={styles.conciergeNote}>Tours and transport are subject to availability and are arranged directly with the hotel team.</div></div>
      {confirmation ? <div className={styles.confirmation}><p className={styles.eyebrow}>INQUIRY RECEIVED · {confirmation.reference}</p><h3>We’ll help you<br /><em>find your way.</em></h3><p>Your {confirmation.activity.toLowerCase()} inquiry for {confirmation.attraction}{confirmation.date ? " on " + confirmation.date : ""} has been saved. The concierge team will follow up using the contact details you provided.</p><div className={styles.confirmSummary}><span>{confirmation.guests} travelers</span><strong>{confirmation.email}</strong></div><button type="button" className={styles.withdraw} onClick={withdraw}>Withdraw inquiry</button></div> : <form className={styles.form} onSubmit={submit}>
        <GuestContactFields value={guestContact} onChange={setGuestContact} errors={contactErrors} onErrorChange={(key, message) => setContactErrors((current) => ({ ...current, [key]: message }))} />
        <p className={styles.formHeading}>CONCIERGE INQUIRY</p>
        <div className={styles.fields}>
          <label>Place you’d like to visit<select required value={attractionName} onChange={(e) => setAttractionName(e.target.value)} disabled={attractions.length === 0}><option value="">{attractions.length === 0 ? "No places available yet" : "Choose a place"}</option>{attractions.map((item) => <option key={item.id}>{item.name}</option>)}</select></label>
          <label>What do you need?<select required value={activity} onChange={(e) => setActivity(e.target.value)} disabled={activities.length === 0}><option value="">{activities.length === 0 ? "No activities available yet" : "Choose an activity"}</option>{activities.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Preferred date <span className={styles.optional}>(optional)</span><input type="date" min={todayLocal()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label>Number of travelers<input type="number" min="1" max="30" required value={guests} onChange={(e) => setGuests(e.target.value)} /></label>
          <label className={styles.fullField}>A little more about your plans <span className={styles.optional}>(optional)</span><textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Group size, accessibility needs, preferred pick-up time…" /></label>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button type="submit" className={styles.submit} disabled={submitting || attractions.length === 0 || activities.length === 0}>{submitting ? "Sending request…" : "Send Request"} <span>↗</span></button><p className={styles.formFootnote}>This request is saved securely with the hotel and is not a confirmed tour or transport booking.</p>
      </form>}
    </section>

  </main>;
}
