import Link from "next/link";
import { roomCatalog } from "../../services/room-service";
import styles from "./booking.module.css";

export const metadata = {
  title: "Choose a room | StayEasy",
  description: "Choose a room to start planning your StayEasy visit.",
};

export default function BookingStartPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/">stay<span>easy</span></Link>
        <Link className={styles.backLink} href="/rooms">Browse all rooms <span aria-hidden="true">↗</span></Link>
      </header>
      <section className={styles.intro}>
        <p className={styles.kicker}>Your stay starts here</p>
        <h1>Choose your<br /><em>room.</em></h1>
        <p>Select a room to continue with your booking details.</p>
      </section>
      <section className={styles.roomList} aria-label="Available rooms">
        {roomCatalog.map((room, index) => (
          <article className={styles.roomCard} key={room.id}>
            <span className={styles.roomNumber}>0{index + 1}</span>
            <div>
              <h2>{room.name}</h2>
              <p>{room.description}</p>
            </div>
            <p className={styles.price}>{"$"}{room.price}<span> / night</span></p>
            <Link href={"/booking/" + room.id} aria-label={"Book " + room.name}>Choose room <span aria-hidden="true">→</span></Link>
          </article>
        ))}
      </section>
    </main>
  );
}
