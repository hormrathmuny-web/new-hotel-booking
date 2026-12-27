const PHONE_PATTERN = /^(?=(?:\D*\d){8,15}\D*$)\+?[0-9\s()\-]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateGuestContact(contact) {
  const errors = {};
  const name = contact.name.trim();
  const email = contact.email.trim();
  const phone = contact.phone.trim();

  if (name.length < 2) errors.name = "Enter your full name (at least 2 characters).";
  else if (name.length > 100) errors.name = "Your name must be 100 characters or fewer.";

  if (!email) errors.email = "Enter your email address.";
  else if (email.length > 150 || !EMAIL_PATTERN.test(email)) errors.email = "Enter a valid email address.";

  if (!phone) errors.phone = "Enter a phone number so we can reach you.";
  else if (!PHONE_PATTERN.test(phone)) errors.phone = "Use 8 to 15 digits. You may include +, spaces, hyphens, or parentheses.";

  return errors;
}

export function getGuestContactErrors(error) {
  const details = error?.details || {};
  return {
    name: details.name?.[0] || details.guestName?.[0] || "",
    email: details.email?.[0] || "",
    phone: details.phone?.[0] || "",
  };
}
