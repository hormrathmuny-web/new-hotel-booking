"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { roomCatalog } from "../../services/room-service";
import styles from "./rooms.module.css";

const roomTypes = ["All rooms", "Standard", "Deluxe", "Suite", "Family"];

function getNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  return Math.round(
    (new Date(checkOut + "T00:00:00Z") - new Date(checkIn + "T00:00:00Z")) /
      (1000 * 60 * 60 * 24),
  );
}

function getAvailableRoomCount(room, bookings, checkIn, checkOut) {
  if (!checkIn || !checkOut) return room.inventory;
  const overlappingBookings = bookings.filter(
    (booking) =>
      booking.roomId === room.id &&
      booking.status === "confirmed" &&
      booking.checkIn < checkOut &&
      booking.checkOut > checkIn,
  ).length;
  return Math.max(0, room.inventory - overlappingBookings);
}

export default function RoomsPage() {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [selectedType, setSelectedType] = useState("All rooms");
  const [search, setSearch] = useState({ adults: 2, children: 0, checkIn: "", checkOut: "" });
  const [searchError, setSearchError] = useState("");
  const [savedBookings, setSavedBookings] = useState([]);
  const nights = getNights(search.checkIn, search.checkOut);

  useEffect(() => {
    function refreshBookings() {
      try {
        const stored = JSON.parse(localStorage.getItem("stayeasy.bookings") || "[]");
        setSavedBookings(Array.isArray(stored) ? stored : []);
      } catch {
        setSavedBookings([]);
      }
    }

    refreshBookings();
    window.addEventListener("storage", refreshBookings);
    window.addEventListener("stayeasy-bookings-updated", refreshBookings);
    return () => {
      window.removeEventListener("storage", refreshBookings);
      window.removeEventListener("stayeasy-bookings-updated", refreshBookings);
    };
  }, []);

  const visibleRooms = useMemo(
    () =>
      roomCatalog.filter((room) => {
        const matchesType = selectedType === "All rooms" || room.type === selectedType;
        const matchesGuests =
          room.maxAdults >= search.adults && room.maxChildren >= search.children;
        return matchesType && matchesGuests &&
          getAvailableRoomCount(room, savedBookings, search.checkIn, search.checkOut) > 0;
      }),
    [savedBookings, search, selectedType],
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
      <header className={styles.header}>
        <Link className={styles.brand} href="/">stay<span>easy</span></Link>
        <Link className={styles.headerLink} href="/">Back to home <span aria-hidden="true">↗</span></Link>
      </header>

      <section className={styles.intro}>
        <p className={styles.kicker}>Find your place to stay</p>
        <h1>A room for<br /><em>your kind of trip.</em></h1>
        <p>Choose your dates and guests to find a room that feels just right.</p>
      </section>

      <form className={styles.searchPanel} onSubmit={handleSearch}>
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
        <button className={styles.searchButton} type="submit">Find rooms <span aria-hidden="true">→</span></button>
      </form>
      {searchError && <p className={styles.searchError} role="alert">{searchError}</p>}
      <p className={styles.rateNote}>Sample room inventory and nightly rates. Final availability can be confirmed when a booking service is connected.</p>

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

        {visibleRooms.length > 0 ? (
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
                    <span className={styles.roomSize}>{room.size}</span>
                  </div>
                  <p className={styles.description}>{room.description}</p>
                  <p className={styles.capacity}>
                    Up to {room.maxAdults} adults{room.maxChildren > 0 ? " + " + room.maxChildren + " children" : ""}
                  </p>
                  <p className={styles.availability}>
                    {getAvailableRoomCount(room, savedBookings, search.checkIn, search.checkOut)}{" "}
                    {getAvailableRoomCount(room, savedBookings, search.checkIn, search.checkOut) === 1 ? "room" : "rooms"} available for these dates
                  </p>
                  <div className={styles.amenities}>
                    {room.amenities.slice(0, 3).map((amenity) => <span key={amenity}>{amenity}</span>)}
                  </div>
                  <div className={styles.roomFooter}>
                    <p className={styles.price}>{"$"}{room.price}<span> / night</span>
                      {nights > 0 && <small>{"$"}{room.price * nights} total for {nights} nights</small>}
                    </p>
                    <Link className={styles.detailsButton} href={"/rooms/" + room.id}>Room details <span aria-hidden="true">↗</span></Link>
                  </div>
                  <Link className={styles.bookButton} href={bookingHref(room.id)}>Choose this room <span aria-hidden="true">→</span></Link>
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
