import Link from "next/link";
import styles from "./page.module.css";
import { getSiteContent } from "@/services/site-service";
import PublicHeader from "@/components/layout/public-header";
import PublicFooter from "@/components/layout/public-footer";

export const dynamic = "force-dynamic";

const nearbyInterests = [
  { title: "Culture & heritage", detail: "Museums, landmarks & local stories", icon: "✳" },
  { title: "Markets & makers", detail: "Neighborhood finds & local flavors", icon: "⌂" },
  { title: "Open air", detail: "Parks, waterfronts & scenic walks", icon: "↗" },
];

function galleryLayoutClass(layout) {
  const classes = {
    large: styles.galleryPhotoLarge,
    room: styles.galleryPhotoRoom,
    dining: styles.galleryPhotoDining,
    lounge: styles.galleryPhotoLounge,
    skybar: styles.galleryPhotoSkybar,
  };
  return classes[layout] || styles.galleryPhotoRoom;
}

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
}

export default async function HomePage() {
  const content = await getSiteContent().catch(() => null);
  const settings = content?.settings || null;
  const experiences = content?.experiences || [];
  const gallery = content?.gallery || [];

  return (
    <main className={styles.site}>
      <PublicHeader hotelName={settings?.hotelName?.trim() || "StayEasy"} />
      <section className={styles.hero} aria-labelledby="hero-title">
        <div
          className={styles.heroImage}
          style={settings?.heroImage ? { backgroundImage: `url("${settings.heroImage}")` } : undefined}
        />
        <div className={styles.heroShade} />
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}><span /> A little space to feel at home</p>
          <h1 id="hero-title">Make room<br />for <em>something</em><br />wonderful.</h1>
          <p className={styles.heroCopy}>
            Slow mornings, shared plates, and new places just around the corner. Your stay starts here.
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.primaryButton} href="/rooms">View Rooms <Arrow /></Link>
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
      </section>

      <section className={styles.story} id="story">
        <div
          className={styles.storyImage}
          role="img"
          aria-label="A calm, welcoming hotel interior"
          style={settings?.storyImage ? { backgroundImage: `url("${settings.storyImage}")` } : undefined}
        />
        <div className={styles.storyContent}>
          <p className={styles.sectionKicker}>The {settings?.hotelName?.trim() || "StayEasy"} feeling</p>
          <h2>A good stay<br />makes room<br />for <em>more.</em></h2>
          <p>
            We believe a hotel should feel like a lovely place to return to, and an easy place to begin. A restful room, a welcoming table, and thoughtful spaces to spend time together all belong under one roof.
          </p>
          <p>
            Whether you’re here for a quiet night, a special meal, or a gathering with people you love, we’re here to make your time away feel a little more like your own.
          </p>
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
              key={experience.id}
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
                <span className={styles.cardLink}>View Details <Arrow /></span>
              </div>
            </Link>
          ))}
        </div>
        {experiences.length === 0 && (
          <p className={styles.locationNote}>Experiences will appear here once they are added by the hotel team.</p>
        )}
      </section>

      <section className={styles.gathering}>
        <div
          className={styles.gatheringImage}
          role="img"
          aria-label="A warmly lit dining table ready for guests"
          style={settings?.gatheringImage ? { backgroundImage: `url("${settings.gatheringImage}")` } : undefined}
        />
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
          <Link className={styles.darkButton} href="/halls">View Event Spaces <Arrow /></Link>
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
            <p className={styles.sectionKicker}>A glimpse of {settings?.hotelName?.trim() || "StayEasy"}</p>
            <h2>Little details.<br /><em>Lovely moments.</em></h2>
          </div>
          <p>Take a look around the spaces made for slowing down, sharing a meal, and celebrating together.</p>
        </div>
        <div className={styles.galleryGrid}>
          {gallery.map((photo) => (
            <div
              className={`${styles.galleryPhoto} ${galleryLayoutClass(photo.layout)}`}
              key={photo.id}
              role="img"
              aria-label={photo.alt}
              style={{ backgroundImage: `url("${photo.image}")` }}
            />
          ))}
        </div>
        {gallery.length === 0 && (
          <p className={styles.locationNote}>Gallery photos will appear here once they are added by the hotel team.</p>
        )}
      </section>

      <section className={styles.location} id="location">
        <div className={styles.locationMap} aria-hidden="true">
          <span className={styles.mapRoadOne} />
          <span className={styles.mapRoadTwo} />
          <span className={styles.mapRoadThree} />
          <span className={styles.mapMarker}>S</span>
          <span className={styles.mapLabel}>{(settings?.hotelName?.trim() || "StayEasy").toUpperCase()}</span>
        </div>
        <div className={styles.locationContent}>
          <p className={styles.sectionKicker}>Find your way here</p>
          <h2>Well placed<br />for <em>what’s next.</em></h2>
          <p>
            Make the most of your visit with local sights, places to eat, and favorite neighborhood walks. Ask our team for recommendations tailored to your stay.
          </p>
          <div className={styles.addressCard}>
            <span className={styles.addressPin} aria-hidden="true">⌖</span>
            <span>
              <strong>{settings?.hotelName || "Hotel address"}</strong>
              <small>{settings?.address || "Address details will appear here once they are added."}</small>
            </span>
          </div>
          <Link className={styles.darkButton} href="/attractions">Explore Nearby <Arrow /></Link>
        </div>
      </section>

  

      <section className={styles.lastCall}>
        <p className={styles.sectionKicker}>Your next chapter starts here</p>
        <h2>We saved you<br />a <em>place.</em></h2>
        <Link className={styles.textButton} href="/rooms">View Rooms <Arrow /></Link>
        <span className={styles.lastCallOrnament} aria-hidden="true">✳</span>
      </section>

      <PublicFooter settings={settings} />
    </main>
  );
}
