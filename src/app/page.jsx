import Link from "next/link";
import styles from "./page.module.css";

export const metadata = {
  title: "StayEasy | A place to feel at home",
  description:
    "Find your stay, reserve a table, plan a celebration, or discover what is nearby at StayEasy.",
};

const experiences = [
  {
    number: "01",
    title: "A room for every kind of trip",
    description:
      "Settle into a comfortable single or double room, or make yourself at home in a family suite.",
    label: "Rooms & suites",
    href: "/rooms",
    image:
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1100&q=85",
  },
  {
    number: "02",
    title: "A table worth gathering around",
    description:
      "Make time for a relaxed meal, a special occasion, or a dinner shared with your favorite people.",
    label: "Restaurant",
    href: "/restaurant",
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1100&q=85",
  },
  {
    number: "03",
    title: "Bring everyone together",
    description:
      "Find a welcoming setting for celebrations, meetings, and the moments that deserve a little more room.",
    label: "Halls & events",
    href: "/halls",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1100&q=85",
  },
  {
    number: "04",
    title: "Stay a little longer after sunset",
    description:
      "Ease into the evening with a rooftop drink, a good conversation, and a view of the city lights.",
    label: "Skybar",
    href: "/skybar",
    image:
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1100&q=85",
  },
];

const nearbyInterests = [
  { title: "Culture & heritage", detail: "Museums, landmarks & local stories", icon: "✳" },
  { title: "Markets & makers", detail: "Neighborhood finds & local flavors", icon: "⌂" },
  { title: "Open air", detail: "Parks, waterfronts & scenic walks", icon: "↗" },
];

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
}

export default function HomePage() {
  return (
    <main className={styles.site}>
      <div className={styles.notice}>
        <span className={styles.noticeDot} />
        A warm welcome, whatever brings you here
        <Link href="/rooms">Find your stay <Arrow /></Link>
      </div>

      <header className={styles.header}>
        <Link className={styles.brand} href="/" aria-label="StayEasy home">
          <span className={styles.brandMark} aria-hidden="true">S</span>
          <span>stay<span className={styles.brandLight}>easy</span></span>
        </Link>
        <nav className={styles.nav} aria-label="Main navigation">
          <Link href="#story">Our story</Link>
          <Link href="#services">Stay & dine</Link>
          <Link href="#gallery">Gallery</Link>
          <Link href="#location">Location</Link>
          <Link href="#contact">Contact & FAQs</Link>
        </nav>
        <Link className={styles.headerCta} href="/booking">
          Book your stay <Arrow />
        </Link>
      </header>

      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroImage} />
        <div className={styles.heroShade} />
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}><span /> A little space to feel at home</p>
          <h1 id="hero-title">Make room<br />for <em>something</em><br />wonderful.</h1>
          <p className={styles.heroCopy}>
            Slow mornings, shared plates, and new places just around the corner. Your stay starts here.
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.primaryButton} href="/rooms">Explore our rooms <Arrow /></Link>
            <Link className={styles.textButton} href="#experiences">See what you can do <span aria-hidden="true">↓</span></Link>
          </div>
        </div>
        <div className={styles.heroCaption}>
          <span>STAY A WHILE</span>
          <span>01 — 04</span>
        </div>
        <div className={styles.heroNote}>
          <span className={styles.noteIcon} aria-hidden="true">✳</span>
          <span>Good days<br />start with a good stay.</span>
        </div>
      </section>

      <section className={styles.welcome} aria-label="Welcome">
        <p className={styles.sectionKicker}>A hotel with room for it all</p>
        <p className={styles.welcomeText}>
          Come for a comfortable night. Stay for <span>the little moments</span> that turn a trip into a story.
        </p>
        <Link className={styles.underlinedLink} href="#story">Get to know us <Arrow /></Link>
      </section>

      <section className={styles.story} id="story">
        <div className={styles.storyImage} role="img" aria-label="A calm, welcoming hotel interior" />
        <div className={styles.storyContent}>
          <p className={styles.sectionKicker}>The StayEasy feeling</p>
          <h2>A good stay<br />makes room<br />for <em>more.</em></h2>
          <p>
            We believe a hotel should feel like a lovely place to return to, and an easy place to begin. A restful room, a welcoming table, and thoughtful spaces to spend time together all belong under one roof.
          </p>
          <p>
            Whether you’re here for a quiet night, a special meal, or a gathering with people you love, we’re here to make your time away feel a little more like your own.
          </p>
          <Link className={styles.underlinedLink} href="#services">Discover the hotel <Arrow /></Link>
        </div>
      </section>

      <section className={styles.experiences} id="services">
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.sectionKicker}>Make yourself at home</p>
            <h2>More than a place<br />to <em>stay.</em></h2>
          </div>
          <p className={styles.headingAside}>
            However you like to spend your time, there’s a little something here for you.
          </p>
        </div>
        <div className={styles.experienceGrid}>
          {experiences.map((experience) => (
            <Link
              className={styles.experienceCard}
              href={experience.href}
              key={experience.number}
            >
              <div
                className={styles.cardImage}
                role="img"
                aria-label={experience.label}
                style={{ backgroundImage: `url("${experience.image}")` }}
              />
              <div className={styles.cardOverlay} />
              <span className={styles.cardNumber}>{experience.number}</span>
              <div className={styles.cardContent}>
                <span className={styles.cardLabel}>{experience.label}</span>
                <h3>{experience.title}</h3>
                <p>{experience.description}</p>
                <span className={styles.cardLink}>Discover <Arrow /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.gathering}>
        <div className={styles.gatheringImage} role="img" aria-label="A warmly lit dining table ready for guests" />
        <div className={styles.gatheringContent}>
          <p className={styles.sectionKicker}>For every kind of occasion</p>
          <h2>Some moments<br />are better <em>together.</em></h2>
          <p>
            From a long lunch with friends to a day worth celebrating, let us help make getting together feel easy.
          </p>
          <div className={styles.occasionList}>
            <span>Birthdays & celebrations</span>
            <span>Meetings & milestones</span>
            <span>Evenings around the table</span>
          </div>
          <Link className={styles.darkButton} href="/halls">Plan your gathering <Arrow /></Link>
        </div>
      </section>

      <section className={styles.nearby}>
        <div className={styles.nearbyHeading}>
          <div>
            <p className={styles.sectionKicker}>Step outside</p>
            <h2>A little more<br />to <em>discover.</em></h2>
          </div>
          <div className={styles.nearbyIntro}>
            <p>
              Find your own way around. From local culture to a quiet walk outdoors, there’s always somewhere new to wander.
            </p>
            <Link className={styles.underlinedLink} href="/attractions">Explore the neighborhood <Arrow /></Link>
          </div>
        </div>
        <div className={styles.nearbyGrid}>
          {nearbyInterests.map((interest, index) => (
            <Link className={styles.nearbyCard} href={`/attractions#place-${index + 1}`} key={interest.title}>
              <span className={styles.nearbyIcon} aria-hidden="true">{interest.icon}</span>
              <span className={styles.nearbyText}>
                <strong>{interest.title}</strong>
                <small>{interest.detail}</small>
              </span>
              <Arrow diagonal />
            </Link>
          ))}
        </div>
        <p className={styles.locationNote}>Ask our team for local recommendations during your stay.</p>
      </section>

      <section className={styles.gallery} id="gallery">
        <div className={styles.galleryHeading}>
          <div>
            <p className={styles.sectionKicker}>A glimpse of StayEasy</p>
            <h2>Little details.<br /><em>Lovely moments.</em></h2>
          </div>
          <p>Take a look around the spaces made for slowing down, sharing a meal, and celebrating together.</p>
        </div>
        <div className={styles.galleryGrid}>
          <div className={`${styles.galleryPhoto} ${styles.galleryPhotoLarge}`} role="img" aria-label="Hotel pool and garden at dusk" />
          <div className={`${styles.galleryPhoto} ${styles.galleryPhotoRoom}`} role="img" aria-label="A comfortable hotel room" />
          <div className={`${styles.galleryPhoto} ${styles.galleryPhotoDining}`} role="img" aria-label="A restaurant table set for dinner" />
          <div className={`${styles.galleryPhoto} ${styles.galleryPhotoLounge}`} role="img" aria-label="A warmly lit hotel lounge" />
          <div className={`${styles.galleryPhoto} ${styles.galleryPhotoSkybar}`} role="img" aria-label="A rooftop bar in the evening" />
        </div>
      </section>

      <section className={styles.location} id="location">
        <div className={styles.locationMap} aria-hidden="true">
          <span className={styles.mapRoadOne} />
          <span className={styles.mapRoadTwo} />
          <span className={styles.mapRoadThree} />
          <span className={styles.mapMarker}>S</span>
          <span className={styles.mapLabel}>STAYEASY</span>
        </div>
        <div className={styles.locationContent}>
          <p className={styles.sectionKicker}>Find your way here</p>
          <h2>Well placed<br />for <em>what’s next.</em></h2>
          <p>
            Make the most of your visit with local sights, places to eat, and favorite neighborhood walks. Ask our team for recommendations tailored to your stay.
          </p>
          <div className={styles.addressCard}>
            <span className={styles.addressPin} aria-hidden="true">⌖</span>
            <span><strong>Hotel address</strong><small>Add the hotel’s street address and city here.</small></span>
          </div>
          <Link className={styles.darkButton} href="/attractions">Explore nearby <Arrow /></Link>
        </div>
      </section>

      <section className={styles.contact} id="contact">
        <div className={styles.contactIntro}>
          <p className={styles.sectionKicker}>We’re happy to help</p>
          <h2>Questions?<br /><em>Just ask.</em></h2>
          <p>For help with a stay, dining, or an event, get in touch with our team or start planning online.</p>
          <Link className={styles.primaryButton} href="/booking">Plan your stay <Arrow /></Link>
          <p className={styles.contactDetails}>Add the hotel’s phone number and email address here.</p>
        </div>
        <div className={styles.faqList}>
          <p className={styles.sectionKicker}>A few helpful answers</p>
          <details>
            <summary>What can I arrange at StayEasy?</summary>
            <p>Book a room, reserve a restaurant table, ask about a hall for your occasion, or visit the skybar.</p>
          </details>
          <details>
            <summary>How do I book a room?</summary>
            <p>Choose a room, add your dates and guest details, then continue through the booking steps.</p>
          </details>
          <details>
            <summary>Can I plan a celebration or gathering?</summary>
            <p>Yes. Explore the halls and restaurant options, then contact the hotel to discuss the details of your occasion.</p>
          </details>
          <details>
            <summary>Where can I find nearby attractions?</summary>
            <p>Visit the nearby places section or ask the hotel team for recommendations once you share your travel dates.</p>
          </details>
        </div>
      </section>

      <section className={styles.lastCall}>
        <p className={styles.sectionKicker}>Your next chapter starts here</p>
        <h2>We saved you<br />a <em>place.</em></h2>
        <Link className={styles.primaryButton} href="/booking">Make a reservation <Arrow /></Link>
        <span className={styles.lastCallOrnament} aria-hidden="true">✳</span>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footerTop}>
          <Link className={styles.brand} href="/" aria-label="StayEasy home">
            <span className={styles.brandMark} aria-hidden="true">S</span>
            <span>stay<span className={styles.brandLight}>easy</span></span>
          </Link>
          <p>A good place to land<br />and a lovely place to linger.</p>
          <Link className={styles.footerCta} href="/booking">Plan your stay <Arrow /></Link>
        </div>
        <div className={styles.footerBottom}>
          <span>© {new Date().getFullYear()} StayEasy Hotel</span>
          <div>
            <Link href="/rooms">Rooms</Link>
            <Link href="/restaurant">Restaurant</Link>
            <Link href="/skybar">Skybar</Link>
            <Link href="/attractions">Nearby places</Link>
          </div>
          <span>Made for memorable stays</span>
        </div>
      </footer>
    </main>
  );
}
