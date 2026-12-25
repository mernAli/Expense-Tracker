import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const isSmtpConfigured = Boolean(env.smtp.user && env.smtp.pass && env.emailFrom);

const transporter = isSmtpConfigured
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: false,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
    })
  : null;

const subjects = {
  verify: "Verify your Expense Tracker account",
  reset: "Reset your Expense Tracker password",
};

export const sendOtpEmail = async ({ to, name, code, purpose }) => {
  if (env.nodeEnv !== "production") {
    console.log(`[DEV] ${purpose} OTP for ${to}: ${code}`);
  }

  if (!transporter) {
    if (env.nodeEnv === "production") {
      throw new Error("Email service is not configured");
    }
    return;
  }

  const action = purpose === "verify" ? "verify your account" : "reset your password";

  await transporter.sendMail({
    from: env.emailFrom,
    to,
    subject: subjects[purpose],
    text: `Hi ${name},\n\nYour code to ${action} is ${code}.\nIt expires in 10 minutes. If you did not request this, you can ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:420px">
      <p>Hi ${name},</p>
      <p>Your code to ${action}:</p>
      <p style="font-size:32px;letter-spacing:6px;font-weight:bold;color:#0f766e">${code}</p>
      <p style="color:#64748b">It expires in 10 minutes. If you did not request this, you can ignore this email.</p>
    </div>`,
  });
};
