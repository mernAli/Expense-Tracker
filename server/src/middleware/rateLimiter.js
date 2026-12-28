import rateLimit from "express-rate-limit";

const buildLimiter = (max, message) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message },
  });

export const authLimiter = buildLimiter(30, "Too many attempts. Try again in 15 minutes");
export const otpLimiter = buildLimiter(10, "Too many code requests. Try again in 15 minutes");
export const refreshLimiter = buildLimiter(200, "Too many session checks. Try again in 15 minutes");
