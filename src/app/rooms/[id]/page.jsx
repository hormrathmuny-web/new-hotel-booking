import Link from "next/link";
import { notFound } from "next/navigation";
import { getRoomById, roomCatalog } from "../../../services/room-service";
import styles from "./room.module.css";

export function generateStaticParams() {
  return roomCatalog.map((room) => ({ id: String(room.id) }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const room = getRoomById(id);
  return {
    title: room ? room.name + " | StayEasy" : "Room not found | StayEasy",
  };
}

export default async function RoomDetailsPage({ params }) {
  const { id } = await params;
  const room = getRoomById(id);
  if (!room) notFound();

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/">stay<span>easy</span></Link>
        <Link className={styles.headerLink} href="/rooms">← All rooms</Link>
      </header>

      <section className={styles.roomIntro}>
        <div>
          <p className={styles.kicker}>{room.type} room · {room.size}</p>
          <h1>{room.name}</h1>
          <p>{room.description}</p>
        </div>
        <div className={styles.priceBox}>
          <span>From</span>
          <strong>{"$"}{room.price}</strong>
          <small>per night</small>
<<<<<<< Updated upstream
          <Link href={"/booking/" + room.id}>Choose this room <span aria-hidden="true">→</span></Link>
=======
          <Link href={"/booking/" + encodeURIComponent(room.id)}>Book this room <span aria-hidden="true">→</span></Link>
>>>>>>> Stashed changes
        </div>
      </section>

      <section className={styles.gallery} aria-label={room.name + " photos"}>
        <div
          className={styles.photoMain}
          role="img"
          aria-label={room.name + " main view"}
          style={{ backgroundImage: "url(" + room.photos[0] + ")" }}
        />
        {room.photos.slice(1).map((photo, index) => (
          <div
            className={styles.photoSmall}
            key={photo}
            role="img"
            aria-label={room.name + " view " + (index + 2)}
            style={{ backgroundImage: "url(" + photo + ")" }}
          />
        ))}
      </section>

      <section className={styles.details}>
        <div className={styles.description}>
          <p className={styles.kicker}>Settle in</p>
          <h2>Room to rest<br />and recharge.</h2>
          <p>{room.description} Designed for an easy, comfortable stay, with useful details close at hand.</p>
          <div className={styles.roomFacts}>
            <span><strong>{room.size}</strong>Room size</span>
            <span><strong>{room.maxAdults}</strong>Adults max</span>
            <span><strong>{room.maxChildren}</strong>Children max</span>
          </div>
        </div>
        <div className={styles.amenityPanel}>
          <p className={styles.kicker}>In your room</p>
          <h2>Thoughtful comforts</h2>
          <ul>
            {room.amenities.map((amenity) => <li key={amenity}><span aria-hidden="true">✓</span>{amenity}</li>)}
          </ul>
        </div>
      </section>

      <section className={styles.bookingNote}>
        <div>
          <p className={styles.kicker}>Make it yours</p>
          <h2>Ready to settle in?</h2>
          <p>Choose your dates and guests to continue with this room.</p>
        </div>
        <Link href={"/booking/" + room.id}>Check dates & book <span aria-hidden="true">→</span></Link>
      </section>
    </main>
  );
}
