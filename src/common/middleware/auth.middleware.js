import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.js";
import { findUserById } from "../../modules/user/user.repository.js";

export const verifyToken = async (req, res, next) => {
  try {
    const [scheme, token] = (req.headers.authorization || "").split(" ");
    if (scheme !== "Bearer" || !token) {
      throw new ApiError(401, "Authentication required", "NO_TOKEN");
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      throw new ApiError(401, "Invalid or expired token", "INVALID_TOKEN");
    }

    // load the user every time so a deactivated staff is blocked immediately
    const user = await findUserById(payload.id);
    if (!user || user.status !== "active") {
      throw new ApiError(401, "Account not found or inactive", "ACCOUNT_INACTIVE");
    }

    req.user = {
      id: String(user._id),
      role: user.role,
      permissions: user.permissions ? user.permissions.toObject() : {},
    };
    next();
  } catch (err) {
    next(err);
  }
};

export const isAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return next(new ApiError(403, "Admin access only", "FORBIDDEN"));
  }
  next();
};

// usage: router.get("/", verifyToken, requirePermission("members"), handler)
// admin always passes, staff needs the toggle switched on
export const requirePermission = (key) => (req, res, next) => {
  if (req.user?.role === "admin") return next();
  if (req.user?.permissions?.[key] === true) return next();
  next(new ApiError(403, "You do not have access to this section", "NO_PERMISSION"));
};