import Otp from "../models/Otp.js";
import { ApiError } from "../utils/ApiError.js";
import { generateOtp, hashOtp, isOtpMatch } from "../utils/otp.js";
import { sendOtpEmail } from "./email.service.js";

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

export const issueOtp = async ({ email, name, purpose }) => {
  const existing = await Otp.findOne({ email, purpose });
  if (existing && Date.now() - existing.updatedAt.getTime() < RESEND_COOLDOWN_MS) {
    throw new ApiError(429, "Please wait a minute before requesting another code", "OTP_COOLDOWN");
  }

  const code = generateOtp();
  await Otp.findOneAndUpdate(
    { email, purpose },
    {
      codeHash: hashOtp(email, purpose, code),
      attempts: 0,
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await sendOtpEmail({ to: email, name, code, purpose });
};

export const consumeOtp = async ({ email, purpose, code }) => {
  const record = await Otp.findOne({ email, purpose });
  if (!record || record.expiresAt < new Date()) {
    throw new ApiError(400, "Code is invalid or has expired", "OTP_INVALID");
  }
  if (record.attempts >= MAX_ATTEMPTS) {
    await record.deleteOne();
    throw new ApiError(429, "Too many wrong attempts. Request a new code", "OTP_LOCKED");
  }

  if (!isOtpMatch(email, purpose, code, record.codeHash)) {
    record.attempts += 1;
    await record.save();
    throw new ApiError(400, "Code is invalid or has expired", "OTP_INVALID");
  }

  await record.deleteOne();
};
