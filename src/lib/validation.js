const INSTITUTIONAL_EMAIL = /^[^\s@]+@[^\s@]+\.(?:edu|ac\.in|org)$/i;
const PHONE = /^\d{10}$/;
const INSTITUTE_ID = /^[A-Z0-9][A-Z0-9-]{3,31}$/i;

export function normalizeEmail(value = "") {
  return String(value).trim().toLowerCase();
}

export function validateLogin(body) {
  if (!body || typeof body !== "object") return "Invalid request.";
  if (!INSTITUTIONAL_EMAIL.test(normalizeEmail(body.email))) {
    return "Enter a valid official institutional email.";
  }
  if (typeof body.password !== "string" || body.password.length < 8) {
    return "Enter your password.";
  }
  return null;
}

export function validateRegistration(body) {
  if (!body || typeof body !== "object") return "Invalid request.";
  if (typeof body.name !== "string" || body.name.trim().length < 2 || body.name.length > 100) {
    return "Enter your full name.";
  }
  if (!INSTITUTE_ID.test(String(body.instituteId ?? "").trim())) {
    return "Enter a valid institute ID.";
  }
  if (!INSTITUTIONAL_EMAIL.test(normalizeEmail(body.email))) {
    return "Use your official institutional email address.";
  }
  if (!PHONE.test(String(body.contactNumber ?? "").trim())) {
    return "Contact number must contain exactly 10 digits.";
  }
  if (
    typeof body.permanentAddress !== "string" ||
    body.permanentAddress.trim().length < 10 ||
    body.permanentAddress.length > 500
  ) {
    return "Enter a complete permanent address.";
  }
  if (typeof body.password !== "string" || body.password.length < 8 || body.password.length > 128) {
    return "Password must be between 8 and 128 characters.";
  }
  const specialCharacters = body.password.match(/[^A-Za-z0-9]/g) ?? [];
  if (!/[A-Za-z]/.test(body.password) || !/\d/.test(body.password) || specialCharacters.length < 2) {
    return "Password needs a letter, a number, and at least two special characters.";
  }
  return null;
}
