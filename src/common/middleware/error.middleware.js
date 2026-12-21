import ApiError from "../utils/ApiError.js";

// Put after all routes in app.js
export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, "ROUTE_NOT_FOUND"));
};

// Must keep all 4 arguments, Express uses that to detect an error handler.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let code = typeof err.code === "string" ? err.code : null;
  const errors = err.errors && Array.isArray(err.errors) ? err.errors : null;

  // Bad ObjectId, e.g. /api/gym-plans/abc
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}`;
    code = "INVALID_ID";
  }
  // File upload problems (file too big, wrong field name ...)
  else if (err.name === "MulterError") {
    statusCode = 400;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? "File is too large"
        : err.code === "LIMIT_UNEXPECTED_FILE"
          ? `Unexpected file field "${err.field}"`
          : err.message;
    code = "UPLOAD_ERROR";
  }
  // Mongoose schema validation
  else if (err.name === "ValidationError" && err.errors && !Array.isArray(err.errors)) {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
    code = "VALIDATION_ERROR";
  }
  // Unique index violation
  else if (err.code === 11000) {
    statusCode = 409;
    message = `Duplicate value for: ${Object.keys(err.keyValue || {}).join(", ")}`;
    code = "DUPLICATE";
  }

  if (statusCode >= 500) {
    console.error(err);
    message = "Something went wrong on the server";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(code && { code }),
    ...(errors && { errors }),
  });
};