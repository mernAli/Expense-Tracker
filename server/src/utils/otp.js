import crypto from "crypto";
import { env } from "../config/env.js";

export const generateOtp = () => crypto.randomInt(0, 1000000).toString().padStart(6, "0");

export const hashOtp = (email, purpose, code) =>
  crypto.createHmac("sha256", env.jwtSecret).update(`${email}:${purpose}:${code}`).digest("hex");

export const isOtpMatch = (email, purpose, code, storedHash) => {
  const candidate = Buffer.from(hashOtp(email, purpose, code));
  const stored = Buffer.from(storedHash);
  return candidate.length === stored.length && crypto.timingSafeEqual(candidate, stored);
};
