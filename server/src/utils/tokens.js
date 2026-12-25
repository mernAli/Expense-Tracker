import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const signAccessToken = (userId) =>
  jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: env.accessTokenExpiresIn });

export const signRefreshToken = (userId) =>
  jwt.sign({ sub: userId }, env.jwtRefreshSecret, { expiresIn: env.refreshTokenExpiresIn });

export const verifyAccessToken = (token) => jwt.verify(token, env.jwtSecret);

export const verifyRefreshToken = (token) => jwt.verify(token, env.jwtRefreshSecret);

const isProduction = env.nodeEnv === "production";

export const refreshCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/api/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};
