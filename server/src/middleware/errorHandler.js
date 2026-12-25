export const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

export const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  if (err.type === "entity.parse.failed") status = 400;
  if (err.code === 11000) status = 409;

  res.status(status).json({
    message: status === 500 && process.env.NODE_ENV === "production" ? "Something went wrong" : err.message || "Something went wrong",
    ...(err.code && typeof err.code === "string" && { code: err.code }),
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};
