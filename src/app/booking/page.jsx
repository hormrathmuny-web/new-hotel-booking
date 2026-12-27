import Link from "next/link";
import { getRooms } from "../../services/room-service";
import styles from "./booking.module.css";

export const metadata = {
  title: "Choose a room",
  description: "Choose a room to start planning your visit.",
};

export default async function BookingStartPage() {
  const rooms = await getRooms().catch(() => []);
  return (
    <main className={styles.page}>

      <section className={styles.intro}>
        <p className={styles.kicker}>Your stay starts here</p>
        <h1>Choose your<br /><em>room.</em></h1>
        <p>Select a room to continue with your booking details.</p>
      </section>
      <section className={styles.roomList} aria-label="Available rooms">
        {rooms.map((room, index) => (
          <article className={styles.roomCard} key={room.id}>
            <span className={styles.roomNumber}>{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h2>{room.name}</h2>
              <p>{room.description}</p>
            </div>
            <p className={styles.price}>{"$"}{room.price}<span> / night</span></p>
            <Link href={"/booking/" + room.id} aria-label={"Book " + room.name}>Book this room <span aria-hidden="true">→</span></Link>
          </article>
        ))}
        {rooms.length === 0 && <p>Rooms are temporarily unavailable. Please try again shortly.</p>}
      </section>
    </main>
  );
}
