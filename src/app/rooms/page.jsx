"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getRooms } from "../../services/room-service";
import styles from "./rooms.module.css";

function getNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  return Math.round(
    (new Date(checkOut + "T00:00:00Z") - new Date(checkIn + "T00:00:00Z")) /
      (1000 * 60 * 60 * 24),
  );
}

export default function RoomsPage() {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [selectedType, setSelectedType] = useState("All rooms");
  const [search, setSearch] = useState({ adults: 2, children: 0, checkIn: "", checkOut: "" });
  const [searchError, setSearchError] = useState("");
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const nights = getNights(search.checkIn, search.checkOut);
  const roomTypes = ["All rooms", ...new Set(rooms.map((room) => room.type))];

  useEffect(() => {
    let active = true;
    getRooms({ checkIn: search.checkIn, checkOut: search.checkOut })
      .then((data) => { if (active) { setRooms(data); setLoadError(""); } })
      .catch(() => { if (active) setLoadError("Rooms aren’t available right now. Please try again shortly."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search.checkIn, search.checkOut]);

  const visibleRooms = useMemo(
    () =>
      rooms.filter((room) => {
        const matchesType = selectedType === "All rooms" || room.type === selectedType;
        const matchesGuests =
          room.maxAdults >= search.adults && room.maxChildren >= search.children;
        return matchesType && matchesGuests &&
          room.available > 0;
      }),
    [rooms, search, selectedType],
  );

  function handleSearch(event) {
    event.preventDefault();
    if (getNights(checkIn, checkOut) < 1) {
      setSearchError("Choose a check-out date after your check-in date.");
      return;
    }
    setSearch({ adults, children, checkIn, checkOut });
    setSearchError("");
  }

  function bookingHref(roomId) {
    const query = new URLSearchParams({
      checkIn: search.checkIn,
      checkOut: search.checkOut,
      adults: String(search.adults),
      children: String(search.children),
    });
    return "/booking/" + roomId + "?" + query.toString();
  }

  return (
    <main className={styles.page}>


      <section className={styles.intro}>
        <p className={styles.kicker}>Find your place to stay</p>
        <h1>A room for<br /><em>your kind of trip.</em></h1>
        <p>Choose your dates and guests to find a room that feels just right.</p>
      </section>

      <form id="availability" className={styles.searchPanel} onSubmit={handleSearch}>
        <label>
          Check in
          <input required type="date" value={checkIn} onChange={(event) => setCheckIn(event.target.value)} />
        </label>
        <label>
          Check out
          <input required min={checkIn || undefined} type="date" value={checkOut} onChange={(event) => setCheckOut(event.target.value)} />
        </label>
        <label>
          Adults
          <select value={adults} onChange={(event) => setAdults(Number(event.target.value))}>
            {[1, 2, 3, 4].map((count) => <option key={count} value={count}>{count} {count === 1 ? "adult" : "adults"}</option>)}
          </select>
        </label>
        <label>
          Children
          <select value={children} onChange={(event) => setChildren(Number(event.target.value))}>
            {[0, 1, 2, 3, 4].map((count) => <option key={count} value={count}>{count} {count === 1 ? "child" : "children"}</option>)}
          </select>
        </label>
        <button className={styles.searchButton} type="submit">See Available Rooms <span aria-hidden="true">→</span></button>
      </form>
      {searchError && <p className={styles.searchError} role="alert">{searchError}</p>}
      <p className={styles.rateNote}>Room rates and availability are supplied by the hotel booking service.</p>

      <section className={styles.results} aria-labelledby="results-heading">
        <div className={styles.resultsHeading}>
          <div>
            <p className={styles.kicker}>{nights > 0 ? nights + (nights === 1 ? " night selected" : " nights selected") : "Choose a room"}</p>
            <h2 id="results-heading">Rooms & suites</h2>
          </div>
          <span>{visibleRooms.length} options</span>
        </div>
        <div className={styles.typeFilters} aria-label="Filter rooms by type">
          {roomTypes.map((type) => (
            <button
              aria-pressed={selectedType === type}
              className={selectedType === type ? styles.activeFilter : ""}
              key={type}
              onClick={() => setSelectedType(type)}
              type="button"
            >
              {type}
            </button>
          ))}
        </div>

        {loadError ? <p className={styles.searchError} role="alert">{loadError}</p> : loading ? <p>Loading available rooms…</p> : visibleRooms.length > 0 ? (
          <div className={styles.roomGrid}>
            {visibleRooms.map((room) => (
              <article className={styles.roomCard} key={room.id}>
                <Link
                  aria-label={"View " + room.name + " details"}
                  className={styles.roomImage}
                  href={"/rooms/" + room.id}
                  style={{ backgroundImage: "url(" + room.image + ")" }}
                >
                  <span className={styles.roomType}>{room.type}</span>
                </Link>
                <div className={styles.roomBody}>
                  <div className={styles.roomTitleLine}>
                    <h3>{room.name}</h3>
                    {room.size && <span className={styles.roomSize}>{room.size}</span>}
                  </div>
                  <p className={styles.description}>{room.description}</p>
                  <p className={styles.capacity}>
                    Up to {room.maxAdults} adults{room.maxChildren > 0 ? " + " + room.maxChildren + " children" : ""}
                  </p>
                  <p className={styles.availability}>
                    {room.available}{" "}
                    {room.available === 1 ? "room" : "rooms"} available for these dates
                  </p>
                  <div className={styles.amenities}>
                    {room.amenities.slice(0, 3).map((amenity) => <span key={amenity}>{amenity}</span>)}
                  </div>
                  <div className={styles.roomFooter}>
                    <p className={styles.price}>{"$"}{room.price}<span> / night</span>
                      {nights > 0 && <small>{"$"}{room.price * nights} total for {nights} nights</small>}
                    </p>
                    <Link className={styles.detailsButton} href={"/rooms/" + room.id}>View Room Details <span aria-hidden="true">↗</span></Link>
                  </div>
                  <Link className={styles.bookButton} href={bookingHref(room.id)}>Book this room <span aria-hidden="true">→</span></Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <h3>No rooms match these guests and filters.</h3>
            <p>Try a different room type or adjust the number of adults and children.</p>
            <button type="button" onClick={() => { setSelectedType("All rooms"); setAdults(1); setChildren(0); setCheckIn(""); setCheckOut(""); setSearch({ adults: 1, children: 0, checkIn: "", checkOut: "" }); }}>Show all rooms</button>
          </div>
        )}
      </section>
    </main>
  );
}
