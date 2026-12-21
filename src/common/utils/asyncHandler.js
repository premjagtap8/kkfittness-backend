// Wraps an async controller so any thrown error goes to the error middleware
// instead of crashing the request. No try/catch needed in controllers.
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export default asyncHandler;