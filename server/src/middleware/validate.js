import { ApiError } from "../utils/ApiError.js";

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const issue = result.error.issues[0];
    const message = issue.code === "invalid_type" ? `${issue.path.join(".")} is required` : issue.message;
    return next(new ApiError(400, message, "VALIDATION_ERROR"));
  }
  req.body = result.data;
  next();
};
