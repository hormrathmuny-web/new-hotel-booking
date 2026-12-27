import Link from "next/link";
import { notFound } from "next/navigation";
import { getRoomById } from "../../../services/room-service";
import styles from "./room.module.css";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const room = await getRoomById(id).catch(() => null);
  return {
    title: room ? room.name : "Room not found",
  };
}

export default async function RoomDetailsPage({ params }) {
  const { id } = await params;
  const room = await getRoomById(id).catch(() => null);
  if (!room) notFound();

  return (
    <main className={styles.page}>


      <section className={styles.roomIntro}>
        <div>
          <p className={styles.kicker}>{room.type} room{room.size ? " · " + room.size : ""}</p>
          <h1>{room.name}</h1>
          <p>{room.description}</p>
        </div>
        <div className={styles.priceBox}>
          <span>From</span>
          <strong>{"$"}{room.price}</strong>
          <small>per night</small>
          <Link href={"/booking/" + encodeURIComponent(room.id)}>Book this room <span aria-hidden="true">→</span></Link>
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
            {room.size && <span><strong>{room.size}</strong>Room size</span>}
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


    </main>
  );
}
