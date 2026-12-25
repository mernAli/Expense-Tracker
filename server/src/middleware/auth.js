import User from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { verifyAccessToken } from "../utils/tokens.js";

export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new ApiError(401, "Not authenticated", "NO_TOKEN");

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, "Session expired", "TOKEN_EXPIRED");
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.isVerified) throw new ApiError(401, "Not authenticated", "NO_USER");

  req.user = user;
  next();
});
