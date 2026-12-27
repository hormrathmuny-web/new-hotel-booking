"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAdminToken } from "@/lib/auth";
import { firstErrorMessage } from "@/lib/api";
import { getAdminCurrentUser } from "@/services/admin-auth-service";
import { createAdminPropertyOwner, getAdminPropertyOwners, updateAdminPropertyOwner } from "@/services/admin-service";
import styles from "./property-owners.module.css";

const SERVICES = ["rooms", "restaurant", "hall", "skybar"];
const blankForm = { name: "", email: "", password: "", services: ["rooms"] };

export default function PropertyOwnersPage() {
  const router = useRouter();
  const [owners, setOwners] = useState([]);
  const [form, setForm] = useState(blankForm);
  const [edits, setEdits] = useState({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const result = await getAdminPropertyOwners();
    setOwners(result);
    setEdits(Object.fromEntries(result.map((owner) => [owner.id, {
      name: owner.name, email: owner.email, services: owner.services, isActive: owner.isActive, password: "",
    }])));
  }

  useEffect(() => {
    let active = true;
    async function initialize() {
      if (!getAdminToken()) {
        router.replace("/admin");
        return;
      }
      try {
        await getAdminCurrentUser();
        await load();
      } catch {
        router.replace("/admin");
      } finally {
        if (active) setLoading(false);
      }
    }
    initialize();
    return () => { active = false; };
  }, [router]);

  function setService(target, service, checked) {
    const current = target === "new" ? form : edits[target];
    const services = checked ? [...new Set([...current.services, service])] : current.services.filter((item) => item !== service);
    if (target === "new") setForm({ ...form, services });
    else setEdits({ ...edits, [target]: { ...current, services } });
  }

  async function createOwner(event) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      await createAdminPropertyOwner({ ...form, isActive: true });
      setForm(blankForm);
      await load();
      setMessage("Property owner account created.");
    } catch (requestError) {
      setError(firstErrorMessage(requestError, "The owner account could not be created."));
    } finally { setBusy(false); }
  }

  async function saveOwner(owner) {
    setBusy(true); setError(""); setMessage("");
    const changes = { ...edits[owner.id] };
    if (!changes.password) delete changes.password;
    try {
      await updateAdminPropertyOwner(owner.id, changes);
      await load();
      setMessage("Property owner details saved.");
    } catch (requestError) {
      setError(firstErrorMessage(requestError, "The owner account could not be updated."));
    } finally { setBusy(false); }
  }

  if (loading) return <main className={styles.page}><p className={styles.muted}>Loading property owners…</p></main>;

  return (
    <main className={styles.page}>
      <header className={styles.header}><div><p className={styles.kicker}>Hotel administration</p><h1>Property owners</h1><p className={styles.muted}>Create owner accounts and assign the services they manage.</p></div><Link href="/admin">Back to admin</Link></header>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {message && <p className={styles.message} role="status">{message}</p>}
      <form className={styles.card} onSubmit={createOwner}>
        <h2>Create an owner account</h2>
        <div className={styles.fields}>
          <label>Name<input required maxLength={255} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
          <label>Email<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
          <label>Initial password<input required type="password" minLength={12} autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
        </div>
        <fieldset><legend>Assigned services</legend>{SERVICES.map((service) => <label className={styles.check} key={service}><input type="checkbox" checked={form.services.includes(service)} onChange={(event) => setService("new", service, event.target.checked)} />{service}</label>)}</fieldset>
        <button disabled={busy || form.services.length === 0}>{busy ? "Saving…" : "Create property owner"}</button>
      </form>
      <section className={styles.list}><h2>Existing accounts</h2>
        {owners.length === 0 && <p className={styles.muted}>No property owner accounts have been created.</p>}
        {owners.map((owner) => {
          const edit = edits[owner.id];
          if (!edit) return null;
          return <form className={styles.card} key={owner.id} onSubmit={(event) => { event.preventDefault(); saveOwner(owner); }}>
            <div className={styles.ownerHeading}><div><h3>{owner.name}</h3><p className={styles.muted}>{owner.email}</p></div><label className={styles.check}><input type="checkbox" checked={edit.isActive} onChange={(event) => setEdits({ ...edits, [owner.id]: { ...edit, isActive: event.target.checked } })} />Account active</label></div>
            <div className={styles.fields}>
              <label>Name<input required value={edit.name} onChange={(event) => setEdits({ ...edits, [owner.id]: { ...edit, name: event.target.value } })} /></label>
              <label>Email<input required type="email" value={edit.email} onChange={(event) => setEdits({ ...edits, [owner.id]: { ...edit, email: event.target.value } })} /></label>
              <label>Replace password (optional)<input type="password" minLength={12} autoComplete="new-password" value={edit.password} onChange={(event) => setEdits({ ...edits, [owner.id]: { ...edit, password: event.target.value } })} /></label>
            </div>
            <fieldset><legend>Assigned services</legend>{SERVICES.map((service) => <label className={styles.check} key={service}><input type="checkbox" checked={edit.services.includes(service)} onChange={(event) => setService(owner.id, service, event.target.checked)} />{service}</label>)}</fieldset>
            <button disabled={busy || edit.services.length === 0}>{busy ? "Saving…" : "Save changes"}</button>
          </form>;
        })}
      </section>
    </main>
  );
}
