import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { issueOtp, consumeOtp } from "../services/otp.service.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  refreshCookieOptions,
} from "../utils/tokens.js";

const PASSWORD_ROUNDS = 12;
const GENERIC_OTP_MESSAGE = "If the email is registered, a code has been sent";

const sendSession = (res, user, status = 200) => {
  res.cookie("refreshToken", signRefreshToken(user.id), refreshCookieOptions);
  res.status(status).json({ accessToken: signAccessToken(user.id), user: user.toSafeObject() });
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing?.isVerified) {
    throw new ApiError(409, "An account with this email already exists", "EMAIL_TAKEN");
  }

  const passwordHash = await bcrypt.hash(password, PASSWORD_ROUNDS);
  const user = existing
    ? Object.assign(existing, { name, passwordHash })
    : new User({ name, email, passwordHash });
  await user.save();

  await issueOtp({ email, name: user.name, purpose: "verify" });
  res.status(201).json({ message: "Account created. Enter the code sent to your email", email });
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  const user = await User.findOne({ email });
  if (!user) throw new ApiError(400, "Code is invalid or has expired", "OTP_INVALID");

  await consumeOtp({ email, purpose: "verify", code: otp });
  user.isVerified = true;
  await user.save();

  sendSession(res, user);
});

export const resendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (user && !user.isVerified) {
    await issueOtp({ email, name: user.name, purpose: "verify" });
  }
  res.json({ message: GENERIC_OTP_MESSAGE });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+passwordHash");
  const isPasswordValid = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !isPasswordValid) {
    throw new ApiError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }
  if (!user.isVerified) {
    throw new ApiError(403, "Please verify your email first", "NOT_VERIFIED");
  }

  sendSession(res, user);
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) throw new ApiError(401, "Not authenticated", "NO_TOKEN");

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw new ApiError(401, "Session expired. Please log in again", "REFRESH_EXPIRED");
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.isVerified) throw new ApiError(401, "Not authenticated", "NO_USER");

  sendSession(res, user);
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie("refreshToken", { ...refreshCookieOptions, maxAge: undefined });
  res.json({ message: "Logged out" });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (user?.isVerified) {
    await issueOtp({ email, name: user.name, purpose: "reset" });
  }
  res.json({ message: GENERIC_OTP_MESSAGE });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body;

  const user = await User.findOne({ email });
  if (!user || !user.isVerified) throw new ApiError(400, "Code is invalid or has expired", "OTP_INVALID");

  await consumeOtp({ email, purpose: "reset", code: otp });
  user.passwordHash = await bcrypt.hash(newPassword, PASSWORD_ROUNDS);
  await user.save();

  res.json({ message: "Password updated. You can now log in" });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toSafeObject() });
});
