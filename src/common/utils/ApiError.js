// Throw this from services: throw new ApiError(404, "Plan not found", "NOT_FOUND")
export default class ApiError extends Error {
  constructor(statusCode, message, code = null, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
  }
}