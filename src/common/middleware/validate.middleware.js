import ApiError from "../utils/ApiError.js";

// Usage: validate({ params: idSchema, query: listSchema, body: createSchema })
// Parsed (trimmed, coerced, defaulted) values are placed on req.validated,
// so controllers read req.validated.body / .params / .query.
export const validate = (schemas) => (req, res, next) => {
  const validated = {};

  for (const part of ["params", "query", "body"]) {
    if (!schemas[part]) continue;

    const result = schemas[part].safeParse(req[part] ?? {});

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || part,
        // A missing field gives a technical message ("received undefined / NaN"); show a clear one
        message: /received (undefined|nan)|^required$/i.test(issue.message)
          ? "This field is required"
          : issue.message,
      }));
      const message = errors.map((e) => `${e.field}: ${e.message}`).join(", ");
      return next(new ApiError(400, message, "VALIDATION_ERROR", errors));
    }

    validated[part] = result.data;
  }

  req.validated = validated;
  next();
};