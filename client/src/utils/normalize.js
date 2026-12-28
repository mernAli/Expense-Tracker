export const normalizeEmail = (email) => email.trim().toLowerCase();

export const digitsOnly = (value, max = 6) => value.replace(/\D/g, "").slice(0, max);
