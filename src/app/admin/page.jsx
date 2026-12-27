"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  createAdminAttraction,
  createAdminRoomType,
  deleteAdminAttraction,
  deleteAdminRoomType,
  getAdminAttractions,
  getAdminActivityLogs,
  getAdminBookings,
  getAdminConciergeInquiries,
  getAdminCustomers,
  getAdminHallRequests,
  getAdminPayments,
  getAdminPaymentConfiguration,
  getAdminRestaurantReservations,
  getAdminRoomTypes,
  getAdminSkybarReservations,
  updateAdminAttraction,
  updateAdminBooking,
  updateAdminCustomer,
  updateAdminConciergeInquiry,
  updateAdminHallRequest,
  updateAdminRestaurantReservation,
  updateAdminRoomType,
  updateAdminSiteSettings,
  updateAdminSkybarReservation,
} from "@/services/admin-service";
import { getAdminCurrentUser, logoutAdmin } from "@/services/admin-auth-service";
import { getManagementSession, logoutManagement } from "@/services/management-auth-service";
import { getSiteContent } from "@/services/site-service";
import { clearAdminToken, getAdminToken, setAdminToken } from "@/lib/auth";
import { firstErrorMessage } from "@/lib/api";
import styles from "./admin.module.css";

const money = (value) => "$" + Number(value || 0).toLocaleString("en-US");
const REQUEST_STATUSES = ["pending", "approved", "declined", "cancelled", "completed"];
const BOOKING_STATUSES = ["pending", "approved", "declined", "cancelled", "completed"];
const emptyRoom = {
  id: null, name: "", price: "", star: 4, size: "", description: "", maxAdults: 2,
  maxChildren: 0, inventory: 1, floor: "", accessories: "", thumbnailFile: null,
  photoFiles: [], removePhotos: [],
};
const emptyAttraction = {
  id: null, name: "", category: "", description: "", hours: "", distance: "",
  travelTime: "", mapQuery: "", tip: "", sortOrder: 0, isActive: true, imageFile: null,
};

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("overview");
  const [customerSearch, setCustomerSearch] = useState("");
  const [activitySearch, setActivitySearch] = useState("");
  const [activityType, setActivityType] = useState("");
  const [activityDate, setActivityDate] = useState("");
  const [paymentSearch, setPaymentSearch] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [paymentService, setPaymentService] = useState("");
  const [data, setData] = useState({
    rooms: [], attractions: [], bookings: [], hall: [], restaurant: [],
    skybar: [], concierge: [], customers: [], activities: [], payments: [], paymentConfiguration: null, site: null,
  });
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState("");
  const [notice, setNotice] = useState("");
  const [roomForm, setRoomForm] = useState(null);
  const [attractionForm, setAttractionForm] = useState(null);
  const [formError, setFormError] = useState("");
  const [siteForm, setSiteForm] = useState({
    hotelName: "", address: "", phone: "", email: "",
    heroFile: null, storyFile: null, gatheringFile: null, attractionsHeroFile: null,
    removeHero: false, removeStory: false, removeGathering: false, removeAttractionsHero: false,
  });
  const [attractionsHeroPreview, setAttractionsHeroPreview] = useState("");

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    setDataError("");
    try {
      const [rooms, attractions, bookings, hall, restaurant, skybar, concierge, site, payments, paymentConfiguration] = await Promise.all([
        getAdminRoomTypes(),
        getAdminAttractions(),
        getAdminBookings(),
        getAdminHallRequests(),
        getAdminRestaurantReservations(),
        getAdminSkybarReservations(),
        getAdminConciergeInquiries(),
        getSiteContent().catch(() => null),
        getAdminPayments(),
        getAdminPaymentConfiguration(),
      ]);
      const [customersResult, activitiesResult] = await Promise.all([getAdminCustomers(), getAdminActivityLogs()]);
      setData({ rooms, attractions, bookings, hall, restaurant, skybar, concierge,
        customers: customersResult.data || [], activities: activitiesResult.data || [], payments: payments || [], paymentConfiguration, site });
      if (site?.settings) {
        setSiteForm((current) => ({
          ...current,
          hotelName: site.settings.hotelName || "",
          address: site.settings.address || "",
          phone: site.settings.phone || "",
          email: site.settings.email || "",
        }));
      }
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        clearAdminToken();
        setUser(null);
        router.replace("/management/login");
      } else {
        setDataError(firstErrorMessage(error, "Admin data could not be loaded."));
      }
    } finally {
      setLoadingData(false);
    }
  }, [router]);

  useEffect(() => () => {
    if (attractionsHeroPreview) URL.revokeObjectURL(attractionsHeroPreview);
  }, [attractionsHeroPreview]);

  useEffect(() => {
    function redirectAfterHistoryRestore() {
      if (!getAdminToken()) router.replace("/management/login");
    }

    window.addEventListener("pageshow", redirectAfterHistoryRestore);
    return () => window.removeEventListener("pageshow", redirectAfterHistoryRestore);
  }, [router]);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      if (!getAdminToken()) {
        try {
          const session = await getManagementSession();
          if (!active) return;
          if (session.user.role === "property_owner") {
            router.replace("/property-owner/dashboard");
          } else if (session.user.role === "admin" && session.token) {
            setAdminToken(session.token);
            setUser(session.user);
            await loadAll();
          } else {
            router.replace("/management/login");
          }
        } catch {
          if (active) router.replace("/management/login");
        }
        if (active) setChecking(false);
        return;
      }
      try {
        const account = await getAdminCurrentUser();
        if (!active) return;
        if (!account.isAdmin) {
          clearAdminToken();
          setUser(null);
          router.replace("/management/login");
          return;
        }
        setUser(account);
        await loadAll();
      } catch {
        clearAdminToken();
        if (active) router.replace("/management/login");
      } finally {
        if (active) setChecking(false);
      }
    }

    restoreSession();
    return () => { active = false; };
  }, [loadAll, router]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    const refreshActivities = () => getAdminActivityLogs()
      .then((result) => {
        if (active) setData((current) => ({ ...current, activities: result.data || [] }));
      })
      .catch(() => {});
    const timer = window.setInterval(refreshActivities, 30000);
    return () => { active = false; window.clearInterval(timer); };
  }, [user]);

  async function handleLogout() {
    await logoutManagement().catch(() => null);
    await logoutAdmin().catch(() => null);
    clearAdminToken();
    setUser(null);
    setData({ rooms: [], attractions: [], bookings: [], hall: [], restaurant: [], skybar: [], concierge: [], customers: [], activities: [], payments: [], paymentConfiguration: null, site: null });
  }

  function flash(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  }

  async function setStatus(kind, id, status) {
    const updaters = {
      bookings: updateAdminBooking,
      hall: updateAdminHallRequest,
      restaurant: updateAdminRestaurantReservation,
      skybar: updateAdminSkybarReservation,
      concierge: updateAdminConciergeInquiry,
    };
    try {
      await updaters[kind](id, status);
      setData((current) => ({
        ...current,
        [kind]: current[kind].map((row) => row.id === id ? { ...row, status } : row),
      }));
      flash("Status updated.");
    } catch (error) {
      setDataError(firstErrorMessage(error, "The status could not be updated."));
    }
  }

  async function setCustomerActive(customer, isActive) {
    try {
      const updated = await updateAdminCustomer(customer.id, { isActive });
      setData((current) => ({
        ...current,
        customers: current.customers.map((item) => item.id === customer.id ? updated : item),
      }));
      flash(isActive ? "Customer account activated." : "Customer account deactivated.");
    } catch (error) {
      setDataError(firstErrorMessage(error, "The customer account could not be updated."));
    }
  }

  async function saveRoom(event) {
    event.preventDefault();
    setFormError("");
    if (!roomForm.id && !roomForm.thumbnailFile) {
      setFormError("Choose a thumbnail image for the new room type.");
      return;
    }
    setBusy(true);
    try {
      const formData = new FormData();
      formData.set("name", roomForm.name);
      formData.set("price", roomForm.price);
      formData.set("star", roomForm.star);
      formData.set("size", roomForm.size);
      formData.set("description", roomForm.description);
      formData.set("max_adults", roomForm.maxAdults);
      formData.set("max_children", roomForm.maxChildren);
      formData.set("inventory", roomForm.inventory);
      formData.set("floor", roomForm.floor);
      roomForm.accessories.split(",").map((item) => item.trim()).filter(Boolean).forEach((item) => formData.append("accessories[]", item));
      if (roomForm.thumbnailFile) formData.append("thumbnail", roomForm.thumbnailFile);
      roomForm.photoFiles.forEach((file) => formData.append("photos[]", file));
      roomForm.removePhotos.forEach((path) => formData.append("remove_photos[]", path));
      if (roomForm.id) {
        await updateAdminRoomType(roomForm.id, formData);
        flash("Room type updated.");
      } else {
        await createAdminRoomType(formData);
        flash("Room type created.");
      }
      setRoomForm(null);
      await loadAll();
    } catch (error) {
      setFormError(firstErrorMessage(error, "The room type could not be saved."));
    } finally {
      setBusy(false);
    }
  }

  async function removeRoom(room) {
    if (!window.confirm("Delete “" + room.name + "” and its rooms? This also removes its uploaded images.")) return;
    try {
      await deleteAdminRoomType(room.id);
      flash("Room type deleted.");
      await loadAll();
    } catch (error) {
      setDataError(firstErrorMessage(error, "The room type could not be deleted."));
    }
  }

  async function saveAttraction(event) {
    event.preventDefault();
    setFormError("");
    if (!attractionForm.id && !attractionForm.imageFile) {
      setFormError("Choose an image for the new attraction.");
      return;
    }
    setBusy(true);
    try {
      const formData = new FormData();
      formData.set("name", attractionForm.name);
      formData.set("category", attractionForm.category);
      formData.set("description", attractionForm.description);
      formData.set("hours", attractionForm.hours);
      formData.set("distance", attractionForm.distance);
      formData.set("travel_time", attractionForm.travelTime);
      formData.set("map_query", attractionForm.mapQuery);
      formData.set("tip", attractionForm.tip);
      formData.set("sort_order", attractionForm.sortOrder);
      formData.set("is_active", attractionForm.isActive ? "1" : "0");
      if (attractionForm.imageFile) formData.append("image", attractionForm.imageFile);
      if (attractionForm.id) {
        await updateAdminAttraction(attractionForm.id, formData);
        flash("Attraction updated.");
      } else {
        await createAdminAttraction(formData);
        flash("Attraction created.");
      }
      setAttractionForm(null);
      await loadAll();
    } catch (error) {
      setFormError(firstErrorMessage(error, "The attraction could not be saved."));
    } finally {
      setBusy(false);
    }
  }

  async function removeAttraction(attraction) {
    if (!window.confirm("Delete “" + attraction.name + "”? Its uploaded image will also be removed.")) return;
    try {
      await deleteAdminAttraction(attraction.id);
      flash("Attraction deleted.");
      await loadAll();
    } catch (error) {
      setDataError(firstErrorMessage(error, "The attraction could not be deleted."));
    }
  }

  async function saveSite(event) {
    event.preventDefault();
    setFormError("");
    setBusy(true);
    try {
      const formData = new FormData();
      formData.set("hotel_name", siteForm.hotelName);
      formData.set("address", siteForm.address);
      formData.set("phone", siteForm.phone);
      formData.set("email", siteForm.email);
      if (siteForm.heroFile) formData.append("hero_image", siteForm.heroFile);
      if (siteForm.storyFile) formData.append("story_image", siteForm.storyFile);
      if (siteForm.gatheringFile) formData.append("gathering_image", siteForm.gatheringFile);
      if (siteForm.attractionsHeroFile) formData.append("attractions_hero_image", siteForm.attractionsHeroFile);
      if (siteForm.removeHero) formData.append("remove_hero_image", "1");
      if (siteForm.removeStory) formData.append("remove_story_image", "1");
      if (siteForm.removeGathering) formData.append("remove_gathering_image", "1");
      if (siteForm.removeAttractionsHero) formData.append("remove_attractions_hero_image", "1");
      const saved = await updateAdminSiteSettings(formData);
      setData((current) => ({ ...current, site: current.site ? { ...current.site, settings: saved } : { settings: saved, experiences: [], gallery: [] } }));
      setSiteForm((current) => ({
        ...current,
        heroFile: null,
        storyFile: null,
        gatheringFile: null,
        attractionsHeroFile: null,
        removeHero: false,
        removeStory: false,
        removeGathering: false,
        removeAttractionsHero: false,
      }));
      setAttractionsHeroPreview("");
      event.target.reset();
      flash(siteForm.attractionsHeroFile ? "Attractions hero image updated." : "Hotel settings saved.");
    } catch (error) {
      setFormError(firstErrorMessage(error, "The hotel settings could not be saved."));
    } finally {
      setBusy(false);
    }
  }

  if (checking) return <main className={styles.page}><p className={styles.loading}>Checking your session…</p></main>;

  if (!user?.isAdmin) {
    return (
      <main className={styles.page}>
        <p className={styles.loading}>Opening the management sign in… <Link href="/management/login">Continue</Link></p>
      </main>
    );
  }

  const tabs = [
    { key: "overview", label: "Overview" },
    { key: "rooms", label: "Rooms", count: data.rooms.length },
    { key: "attractions", label: "Nearby places", count: data.attractions.length },
    { key: "bookings", label: "Bookings", count: data.bookings.length },
    { key: "hall", label: "Hall requests", count: data.hall.length },
    { key: "restaurant", label: "Restaurant", count: data.restaurant.length },
    { key: "skybar", label: "Skybar", count: data.skybar.length },
    { key: "concierge", label: "Concierge", count: data.concierge.length },
    { key: "customers", label: "Customers", count: data.customers.length },
    { key: "activity", label: "Activity log", count: data.activities.length },
    { key: "payments", label: "Payments" },
    { key: "site", label: "Hotel settings" },
  ];

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link className={styles.brand} href="/">stay<span>easy</span><small>admin</small></Link>
        <div className={styles.topbarRight}>
          <span>{user.name} · {user.email}</span>
          <Link href="/">View website</Link>
          <Link href="/admin/property-owners">Property owners</Link>
          <button type="button" onClick={handleLogout}>Sign out</button>
        </div>
      </header>
      <div className={styles.shell}>
        <nav className={styles.sidebar} aria-label="Admin sections">
          {tabs.map((item) => (
            <button key={item.key} type="button" className={tab === item.key ? styles.activeTab : ""} onClick={() => { setTab(item.key); setNotice(""); setDataError(""); }}>
              <span>{item.label}</span>
              {item.count !== undefined && <small>{item.count}</small>}
            </button>
          ))}
        </nav>
        <section className={styles.content}>
          {notice && <p className={styles.noticeBar} role="status">{notice}</p>}
          {dataError && <p className={styles.errorBar} role="alert">{dataError}</p>}

          {tab === "overview" && (
            <div>
              <div className={styles.pageHeading}><div><p className={styles.kicker}>Dashboard</p><h1>Hotel at a glance.</h1></div><button className={styles.refresh} type="button" onClick={loadAll} disabled={loadingData}>{loadingData ? "Refreshing…" : "Refresh data"}</button></div>
              {(() => {
                const now = new Date();
                const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
                const occupied = data.bookings.filter((item) => item.status === "confirmed" && item.checkIn <= today && item.checkOut > today).length;
                const roomCount = data.rooms.reduce((sum, item) => sum + Number(item.inventory || 0), 0);
                const allReservations = [...data.bookings, ...data.hall, ...data.restaurant, ...data.skybar];
                return <div className={styles.stats}>
                  <button type="button" onClick={() => setTab("customers")}><span>Customers</span><strong>{data.customers.length}</strong><small>Registered accounts</small></button>
                  <button type="button" onClick={() => setTab("rooms")}><span>Total rooms</span><strong>{roomCount}</strong><small>{data.rooms.length} room types</small></button>
                  <button type="button" onClick={() => setTab("rooms")}><span>Available today</span><strong>{Math.max(0, roomCount - occupied)}</strong><small>{occupied} currently occupied</small></button>
                  <button type="button" onClick={() => setTab("bookings")}><span>Room reservations</span><strong>{data.bookings.length}</strong><small>{data.bookings.filter((item) => item.status === "pending").length} pending</small></button>
                  <button type="button" onClick={() => setTab("restaurant")}><span>Restaurant</span><strong>{data.restaurant.length}</strong><small>{data.restaurant.filter((item) => item.status === "requested").length} pending</small></button>
                  <button type="button" onClick={() => setTab("hall")}><span>Hall</span><strong>{data.hall.length}</strong><small>{data.hall.filter((item) => item.status === "requested").length} pending</small></button>
                  <button type="button" onClick={() => setTab("skybar")}><span>Skybar</span><strong>{data.skybar.length}</strong><small>{data.skybar.filter((item) => item.status === "requested").length} pending</small></button>
                  <button type="button" onClick={() => setTab("activity")}><span>All reservations</span><strong>{allReservations.length}</strong><small>{allReservations.filter((item) => ["pending", "requested"].includes(item.status)).length} awaiting action</small></button>
                </div>;
              })()}
              <div className={styles.twoCols}>
                <div className={styles.panel}>
                  <h2>Latest activity</h2>
                  {data.activities.length === 0 ? <p className={styles.muted}>New activity will appear here.</p> : (
                    <ul className={styles.activity}>
                      {data.activities.slice(0, 8).map((item) => <li key={item.id}><span><strong>{item.user?.name || "Guest"}</strong> · {item.description}</span><small>{item.created_at ? new Date(item.created_at).toLocaleString() : ""}</small></li>)}
                    </ul>
                  )}
                  <button className={styles.secondary} type="button" onClick={() => setTab("activity")}>View activity log</button>
                </div>
                <div className={styles.panel}>
                  <h2>Hotel contact details</h2>
                  {data.site?.settings ? <dl className={styles.summaryList}><div><dt>Hotel</dt><dd>{data.site.settings.hotelName || "—"}</dd></div><div><dt>Address</dt><dd>{data.site.settings.address || "Not set"}</dd></div><div><dt>Phone</dt><dd>{data.site.settings.phone || "Not set"}</dd></div><div><dt>Email</dt><dd>{data.site.settings.email || "Not set"}</dd></div></dl> : <p className={styles.muted}>Hotel settings have not been loaded.</p>}
                  <button className={styles.secondary} type="button" onClick={() => setTab("site")}>Edit hotel settings</button>
                </div>
                <div className={styles.panel}>
                  <h2>Recorded payment totals</h2>
                  <p className={styles.muted}>No payment records are connected to this project yet. Reservation estimates and booking totals are not verified payments.</p>
                </div>
              </div>
            </div>
          )}

          {tab === "rooms" && (
            <div>
              <div className={styles.pageHeading}><div><p className={styles.kicker}>Inventory</p><h1>Rooms &amp; suites.</h1></div><button className={styles.primary} type="button" onClick={() => { setFormError(""); setRoomForm({ ...emptyRoom }); }}>Add room type</button></div>
              {roomForm && (
                <form className={styles.formCard} onSubmit={saveRoom}>
                  <div className={styles.formTitle}><h2>{roomForm.id ? "Edit room type" : "New room type"}</h2><button type="button" onClick={() => setRoomForm(null)}>Close</button></div>
                  <div className={styles.formGrid}>
                    <label>Name<input required value={roomForm.name} onChange={(event) => setRoomForm({ ...roomForm, name: event.target.value })} /></label>
                    <label>Price per night<input required type="number" min="0" step="0.01" value={roomForm.price} onChange={(event) => setRoomForm({ ...roomForm, price: event.target.value })} /></label>
                    <label>Star rating<input required type="number" min="1" max="5" value={roomForm.star} onChange={(event) => setRoomForm({ ...roomForm, star: event.target.value })} /></label>
                    <label>Size<input value={roomForm.size} placeholder="e.g. 42 m²" onChange={(event) => setRoomForm({ ...roomForm, size: event.target.value })} /></label>
                    <label>Max adults<input required type="number" min="1" value={roomForm.maxAdults} onChange={(event) => setRoomForm({ ...roomForm, maxAdults: event.target.value })} /></label>
                    <label>Max children<input required type="number" min="0" value={roomForm.maxChildren} onChange={(event) => setRoomForm({ ...roomForm, maxChildren: event.target.value })} /></label>
                    <label>Inventory<input required type="number" min="1" max="50" value={roomForm.inventory} onChange={(event) => setRoomForm({ ...roomForm, inventory: event.target.value })} /></label>
                    <label>Floor<input value={roomForm.floor} placeholder="Used for newly added rooms" onChange={(event) => setRoomForm({ ...roomForm, floor: event.target.value })} /></label>
                    <label className={styles.fullField}>Description<textarea rows="3" value={roomForm.description} onChange={(event) => setRoomForm({ ...roomForm, description: event.target.value })} /></label>
                    <label className={styles.fullField}>Amenities <span className={styles.hint}>(comma separated)</span><input value={roomForm.accessories} placeholder="Wi-Fi, Minibar, Balcony" onChange={(event) => setRoomForm({ ...roomForm, accessories: event.target.value })} /></label>
                    <label>Thumbnail {roomForm.id && <span className={styles.hint}>(leave empty to keep current)</span>}<input type="file" accept="image/jpeg,image/png,image/webp" required={!roomForm.id} onChange={(event) => setRoomForm({ ...roomForm, thumbnailFile: event.target.files?.[0] || null })} /></label>
                    <label>Additional photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setRoomForm({ ...roomForm, photoFiles: Array.from(event.target.files || []) })} /></label>
                  </div>
                  {roomForm.id && data.rooms.find((item) => item.id === roomForm.id)?.photoPaths?.length > 0 && (
                    <fieldset className={styles.removePhotos}><legend>Remove existing photos</legend>{data.rooms.find((item) => item.id === roomForm.id).photoPaths.map((path, index) => (
                      <label key={path}><input type="checkbox" checked={roomForm.removePhotos.includes(path)} onChange={() => setRoomForm({ ...roomForm, removePhotos: roomForm.removePhotos.includes(path) ? roomForm.removePhotos.filter((item) => item !== path) : [...roomForm.removePhotos, path] })} />Photo {index + 1}</label>
                    ))}</fieldset>
                  )}
                  {formError && <p className={styles.error} role="alert">{formError}</p>}
                  <button className={styles.primary} type="submit" disabled={busy}>{busy ? "Saving…" : roomForm.id ? "Save room type" : "Create room type"}</button>
                </form>
              )}
              <div className={styles.roomGrid}>
                {data.rooms.map((room) => (
                  <article className={styles.roomCard} key={room.id}>
                    <div className={styles.roomPhoto} style={{ backgroundImage: "url(" + room.thumbnail + ")" }}>{room.star}★</div>
                    <div className={styles.roomBody}>
                      <h3>{room.name}</h3>
                      <p>{money(room.price)} / night · {room.inventory} rooms · sleeps {room.maxAdults}+{room.maxChildren}</p>
                      <div className={styles.rowActions}><button type="button" onClick={() => { setFormError(""); setRoomForm({ ...emptyRoom, id: room.id, name: room.name, price: room.price, star: room.star, size: room.size || "", description: room.description, maxAdults: room.maxAdults, maxChildren: room.maxChildren, inventory: room.inventory, accessories: room.amenities.join(", ") }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button><button type="button" onClick={() => removeRoom(room)}>Delete</button></div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {tab === "attractions" && (
            <div>
              <div className={styles.pageHeading}><div><p className={styles.kicker}>Nearby guide</p><h1>Places to discover.</h1></div><button className={styles.primary} type="button" onClick={() => { setFormError(""); setAttractionForm({ ...emptyAttraction }); }}>Add place</button></div>
              {attractionForm && (
                <form className={styles.formCard} onSubmit={saveAttraction}>
                  <div className={styles.formTitle}><h2>{attractionForm.id ? "Edit place" : "New place"}</h2><button type="button" onClick={() => setAttractionForm(null)}>Close</button></div>
                  <div className={styles.formGrid}>
                    <label>Name<input required value={attractionForm.name} onChange={(event) => setAttractionForm({ ...attractionForm, name: event.target.value })} /></label>
                    <label>Category<input required value={attractionForm.category} onChange={(event) => setAttractionForm({ ...attractionForm, category: event.target.value })} /></label>
                    <label>Distance<input required value={attractionForm.distance} placeholder="2.4 km" onChange={(event) => setAttractionForm({ ...attractionForm, distance: event.target.value })} /></label>
                    <label>Travel time<input required value={attractionForm.travelTime} placeholder="8 min by car" onChange={(event) => setAttractionForm({ ...attractionForm, travelTime: event.target.value })} /></label>
                    <label>Opening hours<input required value={attractionForm.hours} onChange={(event) => setAttractionForm({ ...attractionForm, hours: event.target.value })} /></label>
                    <label>Map search query<input required value={attractionForm.mapQuery} onChange={(event) => setAttractionForm({ ...attractionForm, mapQuery: event.target.value })} /></label>
                    <label>Sort order<input type="number" min="0" value={attractionForm.sortOrder} onChange={(event) => setAttractionForm({ ...attractionForm, sortOrder: event.target.value })} /></label>
                    <label className={styles.fullField}>Description<textarea rows="3" required value={attractionForm.description} onChange={(event) => setAttractionForm({ ...attractionForm, description: event.target.value })} /></label>
                    <label className={styles.fullField}>Local tip<textarea rows="2" value={attractionForm.tip} onChange={(event) => setAttractionForm({ ...attractionForm, tip: event.target.value })} /></label>
                    <label>Image {attractionForm.id && <span className={styles.hint}>(leave empty to keep current)</span>}<input type="file" accept="image/jpeg,image/png,image/webp" required={!attractionForm.id} onChange={(event) => setAttractionForm({ ...attractionForm, imageFile: event.target.files?.[0] || null })} /></label>
                    <label className={styles.checkLabel}><input type="checkbox" checked={attractionForm.isActive} onChange={(event) => setAttractionForm({ ...attractionForm, isActive: event.target.checked })} />Visible on the website</label>
                  </div>
                  {formError && <p className={styles.error} role="alert">{formError}</p>}
                  <button className={styles.primary} type="submit" disabled={busy}>{busy ? "Saving…" : attractionForm.id ? "Save place" : "Create place"}</button>
                </form>
              )}
              <div className={styles.attractionGrid}>
                {data.attractions.map((item) => (
                  <article className={styles.attractionCard} key={item.id}>
                    <div className={styles.attractionPhoto} style={{ backgroundImage: "url(" + item.image + ")" }} />
                    <div className={styles.attractionBody}>
                      <span className={styles.tag}>{item.category}</span>
                      <h3>{item.name}</h3>
                      <p>{item.distance} · {item.travelTime}</p>
                      {!item.isActive && <small className={styles.hidden}>Hidden from website</small>}
                      <div className={styles.rowActions}><button type="button" onClick={() => { setFormError(""); setAttractionForm({ ...emptyAttraction, ...item, imageFile: null }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button><button type="button" onClick={() => removeAttraction(item)}>Delete</button></div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {tab === "bookings" && (
            <div>
              <div className={styles.pageHeading}><div><p className={styles.kicker}>Reservations</p><h1>Room bookings.</h1></div></div>
              <div className={styles.tableWrap}><table><thead><tr><th>Reference</th><th>Guest</th><th>Room</th><th>Stay</th><th>Guests</th><th>Total</th><th>Status</th></tr></thead><tbody>
                {data.bookings.map((item) => <tr key={item.id}><td>{item.reference}</td><td>{item.guestName}<small>{item.email ? <a href={`mailto:${item.email}`}>{item.email}</a> : "Email unavailable"}</small><small>{item.phone ? <a href={`tel:${item.phone}`}>{item.phone}</a> : "Phone unavailable"}</small></td><td>{item.roomName}</td><td>{item.checkIn}<small>to {item.checkOut}</small></td><td>{item.adults} adults<br />{item.children} children</td><td>{money(item.total)}</td><td><select value={item.status} onChange={(event) => setStatus("bookings", item.id, event.target.value)}>{BOOKING_STATUSES.map((status) => <option key={status}>{status}</option>)}</select></td></tr>)}
                {data.bookings.length === 0 && <tr><td colSpan="7" className={styles.emptyCell}>No bookings yet.</td></tr>}
              </tbody></table></div>
            </div>
          )}

          {tab === "hall" && (
            <div>
              <div className={styles.pageHeading}><div><p className={styles.kicker}>Events</p><h1>Hall requests.</h1></div></div>
              <div className={styles.tableWrap}><table><thead><tr><th>Reference</th><th>Guest contact</th><th>Event</th><th>Venue</th><th>Date</th><th>Guests</th><th>Estimate</th><th>Notes</th><th>Status</th></tr></thead><tbody>
                {data.hall.map((item) => <tr key={item.id}><td>{item.reference}<small>{item.type}</small></td><td>{item.guestName || "Legacy request"}<small>{item.email ? <a href={`mailto:${item.email}`}>{item.email}</a> : "Email unavailable"}</small><small>{item.phone ? <a href={`tel:${item.phone}`}>{item.phone}</a> : "Phone unavailable"}</small></td><td>{item.eventType}<small>{item.seating}{item.catering ? " · " + item.catering : ""}</small></td><td>{item.venue}</td><td>{item.eventDate}<small>{item.startTime} · {item.duration}h</small></td><td>{item.guests}</td><td>{money(item.estimateTotal)}<small>deposit {money(item.estimateDeposit)}</small></td><td className={styles.notesCell}>{item.notes || "—"}</td><td><select value={item.status} onChange={(event) => setStatus("hall", item.id, event.target.value)}>{REQUEST_STATUSES.map((status) => <option key={status}>{status}</option>)}</select></td></tr>)}
                {data.hall.length === 0 && <tr><td colSpan="9" className={styles.emptyCell}>No hall requests yet.</td></tr>}
              </tbody></table></div>
            </div>
          )}

          {tab === "restaurant" && (
            <div>
              <div className={styles.pageHeading}><div><p className={styles.kicker}>Dining</p><h1>Restaurant requests.</h1></div></div>
              <div className={styles.tableWrap}><table><thead><tr><th>Reference</th><th>Guest contact</th><th>When</th><th>Party</th><th>Preferences</th><th>Notes</th><th>Status</th></tr></thead><tbody>
                {data.restaurant.map((item) => <tr key={item.id}><td>{item.reference}</td><td>{item.guestName}<small>{item.email ? <a href={`mailto:${item.email}`}>{item.email}</a> : "Email unavailable"}</small><small>{item.phone ? <a href={`tel:${item.phone}`}>{item.phone}</a> : "Phone unavailable"}</small></td><td>{item.date}<small>{item.time}</small></td><td>{item.guests}<small>table for {item.tableSize}</small></td><td>{item.occasion}<small>{item.seating} · {item.packageRequest}</small></td><td className={styles.notesCell}>{[item.dietaryNotes, item.specialRequests].filter(Boolean).join(" · ") || "—"}</td><td><select value={item.status} onChange={(event) => setStatus("restaurant", item.id, event.target.value)}>{REQUEST_STATUSES.map((status) => <option key={status}>{status}</option>)}</select></td></tr>)}
                {data.restaurant.length === 0 && <tr><td colSpan="7" className={styles.emptyCell}>No restaurant requests yet.</td></tr>}
              </tbody></table></div>
            </div>
          )}

          {tab === "skybar" && (
            <div>
              <div className={styles.pageHeading}><div><p className={styles.kicker}>Rooftop</p><h1>Skybar requests.</h1></div></div>
              <div className={styles.tableWrap}><table><thead><tr><th>Reference</th><th>Guest contact</th><th>Area</th><th>When</th><th>Party</th><th>Totals</th><th>Requests</th><th>Status</th></tr></thead><tbody>
                {data.skybar.map((item) => <tr key={item.id}><td>{item.reference}</td><td>{item.guestName || "Legacy request"}<small>{item.email ? <a href={`mailto:${item.email}`}>{item.email}</a> : "Email unavailable"}</small><small>{item.phone ? <a href={`tel:${item.phone}`}>{item.phone}</a> : "Phone unavailable"}</small></td><td>{item.area}<small>{item.seating}</small></td><td>{item.date}<small>{item.time}</small></td><td>{item.guests}<small>{item.occasion}</small></td><td>min {money(item.minimumSpend)}<small>deposit {money(item.deposit)}</small></td><td className={styles.notesCell}>{item.requests || "—"}</td><td><select value={item.status} onChange={(event) => setStatus("skybar", item.id, event.target.value)}>{REQUEST_STATUSES.map((status) => <option key={status}>{status}</option>)}</select></td></tr>)}
                {data.skybar.length === 0 && <tr><td colSpan="8" className={styles.emptyCell}>No skybar requests yet.</td></tr>}
              </tbody></table></div>
            </div>
          )}

          {tab === "concierge" && (
            <div>
              <div className={styles.pageHeading}><div><p className={styles.kicker}>Guest services</p><h1>Concierge inquiries.</h1></div></div>
              <div className={styles.tableWrap}><table><thead><tr><th>Reference</th><th>Guest contact</th><th>Place</th><th>Request</th><th>When</th><th>Travelers</th><th>Notes</th><th>Status</th></tr></thead><tbody>
                {data.concierge.map((item) => <tr key={item.id}><td>{item.reference}</td><td>{item.guestName || "Legacy inquiry"}<small>{item.email ? <a href={`mailto:${item.email}`}>{item.email}</a> : item.contact || "Email unavailable"}</small><small>{item.phone ? <a href={`tel:${item.phone}`}>{item.phone}</a> : "Phone unavailable"}</small></td><td>{item.attraction}</td><td>{item.activity}</td><td>{item.date || "Flexible"}</td><td>{item.guests}</td><td className={styles.notesCell}>{item.notes || "—"}</td><td><select value={item.status} onChange={(event) => setStatus("concierge", item.id, event.target.value)}>{REQUEST_STATUSES.map((status) => <option key={status}>{status}</option>)}</select></td></tr>)}
                {data.concierge.length === 0 && <tr><td colSpan="8" className={styles.emptyCell}>No concierge inquiries yet.</td></tr>}
              </tbody></table></div>
            </div>
          )}

          {tab === "customers" && (
            <div>
              <div className={styles.pageHeading}><div><p className={styles.kicker}>Guest accounts</p><h1>Customers.</h1></div><input aria-label="Search customers" placeholder="Search name or email" value={customerSearch} onChange={(event) => setCustomerSearch(event.target.value)} /></div>
              <div className={styles.tableWrap}><table><thead><tr><th>Customer</th><th>Registered</th><th>Room bookings</th><th>Account</th><th>Actions</th></tr></thead><tbody>
                {data.customers.filter((item) => `${item.name} ${item.email}`.toLowerCase().includes(customerSearch.toLowerCase())).map((item) => <tr key={item.id}><td>{item.name}<small>{item.email}</small></td><td>{item.created_at ? new Date(item.created_at).toLocaleDateString() : "—"}</td><td>{item.bookings_count || 0}</td><td>{item.is_active ? "Active" : "Deactivated"}</td><td><div className={styles.rowActions}><button type="button" onClick={async () => { const name = window.prompt("Customer name", item.name); if (name === null) return; const email = window.prompt("Customer email", item.email); if (email === null) return; try { const updated = await updateAdminCustomer(item.id, { name, email }); setData((current) => ({ ...current, customers: current.customers.map((customer) => customer.id === item.id ? updated : customer) })); flash("Customer details updated."); } catch (error) { setDataError(firstErrorMessage(error, "Customer details could not be updated.")); } }}>{"Edit"}</button><button type="button" onClick={() => setCustomerActive(item, !item.is_active)}>{item.is_active ? "Deactivate" : "Activate"}</button></div></td></tr>)}
                {data.customers.length === 0 && <tr><td colSpan="5" className={styles.emptyCell}>No customer accounts found.</td></tr>}
              </tbody></table></div>
              <p className={styles.muted}>Passwords and authentication tokens are never shown. Up to 50 newest customer accounts are loaded.</p>
            </div>
          )}

          {tab === "activity" && (
            <div>
              <div className={styles.pageHeading}><div><p className={styles.kicker}>Audit trail</p><h1>Activity log.</h1></div><button className={styles.refresh} type="button" onClick={loadAll} disabled={loadingData}>Refresh</button></div>
              <div className={styles.formGrid}>
                <label>Search<input value={activitySearch} onChange={(event) => setActivitySearch(event.target.value)} placeholder="Activity, customer or email" /></label>
                <label>Type<select value={activityType} onChange={(event) => setActivityType(event.target.value)}><option value="">All types</option>{[...new Set(data.activities.map((item) => item.activity_type))].map((type) => <option key={type} value={type}>{type}</option>)}</select></label>
                <label>Date<input type="date" value={activityDate} onChange={(event) => setActivityDate(event.target.value)} /></label>
              </div>
              <div className={styles.tableWrap}><table><thead><tr><th>Time</th><th>Activity</th><th>Customer</th><th>Record</th><th>Result</th></tr></thead><tbody>
                {data.activities.filter((item) => (!activityType || item.activity_type === activityType) && (!activityDate || item.created_at?.slice(0, 10) === activityDate) && `${item.description} ${item.activity_type} ${item.user?.name || item.admin?.name || ""} ${item.user?.email || item.admin?.email || ""}`.toLowerCase().includes(activitySearch.toLowerCase())).map((item) => <tr key={item.id}><td>{item.created_at ? new Date(item.created_at).toLocaleString() : "—"}</td><td>{item.activity_type}<small>{item.description}</small></td><td>{item.admin ? `${item.admin.name} (admin)` : item.user?.name || "Guest"}<small>{item.admin?.email || item.user?.email || "No account linked"}</small></td><td>{item.subject_type ? `${item.subject_type} #${item.subject_id}` : "—"}</td><td>{item.status}</td></tr>)}
                {data.activities.length === 0 && <tr><td colSpan="5" className={styles.emptyCell}>No activities have been recorded yet.</td></tr>}
              </tbody></table></div>
              <p className={styles.muted}>The latest 50 events are shown and refreshed every 30 seconds while this page is open.</p>
            </div>
          )}

          {tab === "payments" && (
            <div><div className={styles.pageHeading}><div><p className={styles.kicker}>Transactions</p><h1>Payment records.</h1></div></div><div className={styles.panel}><h2>{!data.paymentConfiguration?.enabled ? "Temporary booking-only mode is active" : data.paymentConfiguration.usdReady ? "Bakong checkout is configured" : "Bakong checkout needs merchant configuration"}</h2><p className={styles.muted}>USD: {data.paymentConfiguration?.usdReady ? "ready" : "not configured"} · KHR: {data.paymentConfiguration?.khrReady ? "ready" : "not configured"}</p>{!data.paymentConfiguration?.enabled && <p className={styles.muted}>Bookings continue without payment. No payment is recorded as paid. Set BAKONG_PAYMENTS_ENABLED=true after merchant credentials are configured.</p>}{data.paymentConfiguration?.enabled && !data.paymentConfiguration?.usdReady && <p className={styles.muted}>Set these backend environment values to enable payment: {(data.paymentConfiguration?.missing || []).join(", ") || "Bakong merchant configuration"}. The API token is never shown here.</p>}{data.paymentConfiguration?.usdReady && !data.paymentConfiguration?.khrReady && <p className={styles.muted}>Set BAKONG_USD_TO_KHR_RATE to the current rate supplied by the acquiring bank to enable KHR payments.</p>}<div className={styles.filters}><input aria-label="Search payments" placeholder="Booking or transaction reference" value={paymentSearch} onChange={(event) => setPaymentSearch(event.target.value)} /><select aria-label="Filter payments by service" value={paymentService} onChange={(event) => setPaymentService(event.target.value)}><option value="">All services</option>{["rooms", "hall", "restaurant", "skybar"].map((service) => <option key={service} value={service}>{service}</option>)}</select><select aria-label="Filter payments by status" value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)}><option value="">All payment statuses</option>{["pending", "processing", "paid", "failed", "expired", "verification_required", "refunded"].map((status) => <option key={status}>{status}</option>)}</select></div><div className={styles.tableWrap}><table><thead><tr><th>Booking</th><th>Customer</th><th>Service</th><th>Amount</th><th>Payment status</th><th>Transaction</th><th>Paid at</th></tr></thead><tbody>{data.payments.filter((item) => (!paymentService || item.service === paymentService) && (!paymentStatus || item.status === paymentStatus) && `${item.bookingReference} ${item.paymentReference} ${item.transactionReference || ""}`.toLowerCase().includes(paymentSearch.toLowerCase())).map((item) => <tr key={item.id}><td>{item.bookingReference}<small>{item.paymentReference}</small></td><td>{item.customer || "Customer"}<small>{item.email}</small></td><td>{item.service}</td><td>{item.currency} {Number(item.amount).toLocaleString()}</td><td>{item.status}<small>{item.verificationStatus}</small></td><td>{item.transactionReference || "—"}</td><td>{item.paidAt ? new Date(item.paidAt).toLocaleString() : "—"}</td></tr>)}{data.payments.length === 0 && <tr><td colSpan="7" className={styles.emptyCell}>No payment records yet.</td></tr>}</tbody></table></div><p className={styles.muted}>Payment records are created and marked paid only by the Bakong verification flow. This dashboard does not offer manual payment approval.</p></div></div>
          )}

          {tab === "site" && (
            <div>
              <div className={styles.pageHeading}><div><p className={styles.kicker}>Website content</p><h1>Hotel settings.</h1></div></div>
              <form className={styles.formCard} onSubmit={saveSite}>
                <div className={styles.formTitle}><h2>Contact details &amp; imagery</h2><span>Images replace the current files when uploaded.</span></div>
                <div className={styles.formGrid}>
                  <label>Hotel name<input required value={siteForm.hotelName} onChange={(event) => setSiteForm({ ...siteForm, hotelName: event.target.value })} /></label>
                  <label>Email<input required type="email" value={siteForm.email} onChange={(event) => setSiteForm({ ...siteForm, email: event.target.value })} /></label>
                  <label>Phone<input required value={siteForm.phone} onChange={(event) => setSiteForm({ ...siteForm, phone: event.target.value })} /></label>
                  <label>Address<input required value={siteForm.address} onChange={(event) => setSiteForm({ ...siteForm, address: event.target.value })} /></label>
                  <div className={styles.imageField}>
                    <label>Hero image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setSiteForm({ ...siteForm, heroFile: event.target.files?.[0] || null })} /></label>
                    {data.site?.settings?.heroImage && <label className={styles.checkLabelInline}><input type="checkbox" checked={siteForm.removeHero} onChange={(event) => setSiteForm({ ...siteForm, removeHero: event.target.checked })} />Remove current hero image</label>}
                  </div>
                  <div className={styles.imageField}>
                    <label>Story image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setSiteForm({ ...siteForm, storyFile: event.target.files?.[0] || null })} /></label>
                    {data.site?.settings?.storyImage && <label className={styles.checkLabelInline}><input type="checkbox" checked={siteForm.removeStory} onChange={(event) => setSiteForm({ ...siteForm, removeStory: event.target.checked })} />Remove current story image</label>}
                  </div>
                  <div className={styles.imageField}>
                    <label>Gathering image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setSiteForm({ ...siteForm, gatheringFile: event.target.files?.[0] || null })} /></label>
                    {data.site?.settings?.gatheringImage && <label className={styles.checkLabelInline}><input type="checkbox" checked={siteForm.removeGathering} onChange={(event) => setSiteForm({ ...siteForm, removeGathering: event.target.checked })} />Remove current gathering image</label>}
                  </div>
                  <div className={styles.imageField}>
                    <label>Attractions hero image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
                      const file = event.target.files?.[0] || null;
                      setSiteForm({ ...siteForm, attractionsHeroFile: file, removeAttractionsHero: false });
                      setAttractionsHeroPreview(file ? URL.createObjectURL(file) : "");
                    }} /></label>
                    {data.site?.settings?.attractionsHeroImage && <label className={styles.checkLabelInline}><input type="checkbox" checked={siteForm.removeAttractionsHero} onChange={(event) => setSiteForm({ ...siteForm, removeAttractionsHero: event.target.checked })} />Remove current Attractions hero image</label>}
                  </div>
                </div>
                <div className={styles.sitePreviews}>
                  {[["Homepage hero", data.site?.settings?.heroImage], ["Story", data.site?.settings?.storyImage], ["Gathering", data.site?.settings?.gatheringImage], ["Current Attractions hero", data.site?.settings?.attractionsHeroImage], ["New Attractions hero selection", attractionsHeroPreview]].map(([label, image]) => image && <div key={label}><span>{label}</span><div style={{ backgroundImage: "url(" + image + ")" }} /></div>)}
                </div>
                {formError && <p className={styles.error} role="alert">{formError}</p>}
                <button className={styles.primary} type="submit" disabled={busy}>{busy ? "Saving…" : siteForm.attractionsHeroFile ? "Replace Attractions hero image" : "Save hotel settings"}</button>
              </form>
              <div className={styles.panel}>
                <h2>Homepage experiences &amp; gallery</h2>
                <p className={styles.muted}>Experiences and gallery images are managed by the seeded hotel content and are displayed from the database. Contact details and the images above are editable here.</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
