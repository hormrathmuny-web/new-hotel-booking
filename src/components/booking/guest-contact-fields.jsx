"use client";

import { useEffect, useRef } from "react";
import styles from "./guest-contact-fields.module.css";
import { validateGuestContact } from "@/lib/guest-contact";
import { getCustomerProfile } from "@/lib/auth";

const fields = [
  { key: "name", label: "Full Name", type: "text", autoComplete: "name", placeholder: "Your full name" },
  { key: "email", label: "Email Address", type: "email", autoComplete: "email", placeholder: "you@example.com" },
  { key: "phone", label: "Phone Number", type: "tel", autoComplete: "tel", placeholder: "+855 12 345 678" },
];

export default function GuestContactFields({ value, onChange, onErrorChange, errors = {} }) {
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const profile = getCustomerProfile();
    if (profile) {
      onChangeRef.current({
        name: profile.name || "",
        email: profile.email || "",
        phone: profile.phone || "",
      });
    }
  }, []);

  return (
    <div className={styles.fields}>
      {fields.map((field) => {
        const errorId = `guest-${field.key}-error`;

        return (
          <label className={styles.field} htmlFor={`guest-${field.key}`} key={field.key}>
            <span>{field.label} <span className={styles.required} aria-hidden="true">*</span></span>
            <input
              autoComplete={field.autoComplete}
              id={`guest-${field.key}`}
              type={field.type}
              required
              maxLength={field.key === "name" ? 100 : field.key === "email" ? 150 : 25}
              minLength={field.key === "name" ? 2 : undefined}
              pattern={field.key === "phone" ? "[+0-9 ()-]+" : undefined}
              onInvalid={() => {
                const fieldError = validateGuestContact(value)[field.key] || "Check this required field.";
                onErrorChange?.(field.key, fieldError);
              }}
              value={value[field.key]}
              onChange={(event) => {
                onChange({ ...value, [field.key]: event.target.value });
                onErrorChange?.(field.key, "");
              }}
              onBlur={() => {
                const fieldError = validateGuestContact(value)[field.key] || "";
                onErrorChange?.(field.key, fieldError);
              }}
              placeholder={field.placeholder}
              aria-invalid={Boolean(errors[field.key])}
              aria-describedby={errors[field.key] ? errorId : undefined}
            />
            {errors[field.key] && <span className={styles.error} id={errorId} role="alert">{errors[field.key]}</span>}
          </label>
        );
      })}
    </div>
  );
}
