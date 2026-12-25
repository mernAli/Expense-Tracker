import { z } from "zod";

const email = z.string().trim().toLowerCase().email("Enter a valid email");
const password = z.string().min(8, "Password must be at least 8 characters").max(72, "Password is too long");
const otp = z.string().trim().regex(/^\d{6}$/, "Code must be 6 digits");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email,
  password,
});

export const verifyOtpSchema = z.object({ email, otp });

export const resendOtpSchema = z.object({ email });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({ email, otp, newPassword: password });
