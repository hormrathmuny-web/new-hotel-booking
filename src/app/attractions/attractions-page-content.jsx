"use client";

import { useState } from "react";
import styles from "./attractions.module.css";
import { hotelMapQuery, nearbyAttractions, suggestedActivities } from "@/services/attraction-service";

function todayLocal() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

export default function AttractionsPageContent() {
  const [attraction, setAttraction] = useState(nearbyAttractions[0].name);
  const [activity, setActivity] = useState(suggestedActivities[0]);
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(2);
  const [contact, setContact] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  function directions(item) {
    const url = new URL("https://www.google.com/maps/dir/");
    url.searchParams.set("api", "1");
    url.searchParams.set("origin", hotelMapQuery);
    url.searchParams.set("destination", item.mapQuery);
    return url.toString();
  }

  function submit(event) {
    event.preventDefault();
    if (date && date < todayLocal()) {
      setError("Choose today or a future date for your inquiry.");
      return;
    }
    setError("");
    const inquiry = {
      reference: "EXP-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      status: "inquiry-requested",
      attraction,
      activity,
      date,
      guests: Number(guests),
      contact,
      notes,
      createdAt: new Date().toISOString(),
    };
    try {
      const key = "stayease.attraction-inquiries";
      const previous = JSON.parse(window.localStorage.getItem(key) || "[]");
      window.localStorage.setItem(key, JSON.stringify([inquiry, ...previous]));
      setConfirmation(inquiry);
    } catch {
      setError("Your browser could not save this inquiry. Check your storage settings and try again.");
    }
  }

  function withdraw() {
    try {
      const key = "stayease.attraction-inquiries";
      const saved = JSON.parse(window.localStorage.getItem(key) || "[]").map((item) => item.reference === confirmation.reference ? { ...item, status: "cancelled" } : item);
      window.localStorage.setItem(key, JSON.stringify(saved));
    } finally {
      setConfirmation(null);
    }
  }

  return <main className={styles.page}>
    <header className={styles.header}><a className={styles.brand} href="/">STAYEASE <span>HOTEL</span></a><a href="/" className={styles.headerLink}>BACK TO HOTEL</a></header>
    <section className={styles.hero}>
      <div className={styles.heroImage} /><div className={styles.heroShade} />
      <div className={styles.heroCopy}><p className={styles.eyebrow}>GO A LITTLE FURTHER</p><h1>Out here,<br />there’s <em>more to see.</em></h1><p>Find a new favorite around the corner. From local culture to a quiet walk, let the concierge help you make a day of it.</p><a className={styles.heroLink} href="#discover">DISCOVER NEARBY <span>↓</span></a></div>
    </section>
    <section className={styles.intro} id="discover"><p className={styles.eyebrow}>AROUND THE HOTEL</p><h2>Local places.<br /><em>Lasting memories.</em></h2><p>Explore our hand-picked guide to the area. Ask our team for current directions, opening details and transport advice before you head out.</p></section>
    <p className={styles.sampleNotice}>These attraction names, distances, travel times and opening hours are starter examples. Replace them with verified local details and the hotel’s map location before publishing.</p>
    <section className={styles.attractionGrid} aria-label="Nearby attractions">
      {nearbyAttractions.map((item, index) => <article className={styles.card} id={"place-" + (index + 1)} key={item.id}>
        <div className={styles.cardImage} style={{ backgroundImage: "url(" + item.image + ")" }}><span>{String(index + 1).padStart(2, "0")}</span></div>
        <div className={styles.cardBody}><p className={styles.eyebrow}>{item.category}</p><h3>{item.name}</h3><p className={styles.description}>{item.description}</p>
          <div className={styles.facts}><div><span>FROM THE HOTEL</span><strong>{item.distance} · {item.travelTime}</strong></div><div><span>OPENING HOURS</span><strong>{item.hours}</strong></div></div>
          <p className={styles.tip}><strong>Local tip</strong> {item.tip}</p>
          <a className={styles.mapLink} href={directions(item)} target="_blank" rel="noreferrer">GET DIRECTIONS <span>↗</span></a>
        </div>
      </article>)}
    </section>
    <section className={styles.explore}>
      <div className={styles.exploreIntro}><p className={styles.eyebrow}>YOUR DAY, TAKEN CARE OF</p><h2>Let us help<br />you <em>get there.</em></h2><p>Interested in a guide, a driver or a transfer? Send an inquiry and our concierge will get back to you with options.</p><div className={styles.conciergeNote}>Tours and transport are subject to availability and are arranged directly with the hotel team.</div></div>
      {confirmation ? <div className={styles.confirmation}><p className={styles.eyebrow}>INQUIRY RECEIVED · {confirmation.reference}</p><h3>We’ll help you<br /><em>find your way.</em></h3><p>Your {confirmation.activity.toLowerCase()} inquiry for {confirmation.attraction}{confirmation.date ? " on " + confirmation.date : ""} has been saved. The concierge team will follow up using the contact details you provided.</p><div className={styles.confirmSummary}><span>{confirmation.guests} travelers</span><strong>{confirmation.contact}</strong></div><button type="button" className={styles.withdraw} onClick={withdraw}>Withdraw inquiry</button></div> : <form className={styles.form} onSubmit={submit}>
        <p className={styles.formHeading}>CONCIERGE INQUIRY <span>OPTIONAL</span></p>
        <div className={styles.fields}>
          <label>Place you’d like to visit<select value={attraction} onChange={(e) => setAttraction(e.target.value)}>{nearbyAttractions.map((item) => <option key={item.id}>{item.name}</option>)}</select></label>
          <label>What do you need?<select value={activity} onChange={(e) => setActivity(e.target.value)}>{suggestedActivities.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Preferred date <span className={styles.optional}>(optional)</span><input type="date" min={todayLocal()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label>Number of travelers<input type="number" min="1" max="30" required value={guests} onChange={(e) => setGuests(e.target.value)} /></label>
          <label className={styles.fullField}>Email or phone<input type="text" required value={contact} onChange={(e) => setContact(e.target.value)} placeholder="How should our concierge reach you?" /></label>
          <label className={styles.fullField}>A little more about your plans <span className={styles.optional}>(optional)</span><textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Group size, accessibility needs, preferred pick-up time…" /></label>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button type="submit" className={styles.submit}>Send concierge inquiry <span>↗</span></button><p className={styles.formFootnote}>This request is saved in this browser and is not a confirmed tour or transport booking.</p>
      </form>}
    </section>
    <footer className={styles.footer}><a className={styles.brand} href="/">STAYEASE <span>HOTEL</span></a><span>Stay curious. We’ll help with the rest.</span><a href="/">Return to homepage ↑</a></footer>
  </main>;
}
