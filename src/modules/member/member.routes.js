import express from "express";
import fs from "fs";
import {
  createMember,
  getAllMembers,
  getMemberById,
  updateMember,
  deleteMember,
  updateMemberMeal,
} from "./member.controller.js";
import {
  createMemberSchema,
  updateMemberSchema,
  memberIdParamSchema,
  listMembersQuerySchema,
  memberMealPlanSchema,
} from "./member.validation.js";
import { validate } from "../../common/middleware/validate.middleware.js";
import { memberPhotoUpload } from "../../common/middleware/upload.middleware.js";
import { verifyToken, requirePermission } from "../../common/middleware/auth.middleware.js";

const router = express.Router();

// Everything here needs a login
router.use(verifyToken);

// Staff need "members" switched on to change members (the admin always passes).
const canEdit = requirePermission("members");

// If a request fails AFTER multer saved the photo (validation error, duplicate
// phone ...), delete that photo so the uploads folder does not fill with orphans.
const removeUploadOnError = (err, req, res, next) => {
  if (req.file?.path) {
    fs.unlink(req.file.path, () => {});
  }
  next(err);
};

// GET    /api/members         list (?search= &status=active &page=1 &limit=10)
// Reads only need a login: Assign Plan, Fees, Attendance, Meals ... pick members from this list.
router.get("/", validate({ query: listMembersQuerySchema }), getAllMembers);

// GET    /api/members/:id     one member
router.get("/:id", validate({ params: memberIdParamSchema }), getMemberById);

// "photo" must match the field name used in the frontend FormData.
// The photo is optional.

// POST   /api/members         create (multipart/form-data)
router.post(
  "/",
  canEdit,
  memberPhotoUpload.single("photo"),
  validate({ body: createMemberSchema }),
  createMember,
  removeUploadOnError,
);

// PATCH  /api/members/:id     edit (multipart/form-data, send only changed fields)
router.patch(
  "/:id",
  canEdit,
  memberPhotoUpload.single("photo"),
  validate({ params: memberIdParamSchema, body: updateMemberSchema }),
  updateMember,
  removeUploadOnError,
);

// DELETE /api/members/:id     soft delete
router.delete("/:id", canEdit, validate({ params: memberIdParamSchema }), deleteMember);

// PATCH  /api/members/:id/mealPlan   used by the Meal Plans module,
// so it needs the "mealPlans" permission, not "members"
router.patch(
  "/:id/mealPlan",
  requirePermission("mealPlans"),
  validate({ params: memberIdParamSchema, body: memberMealPlanSchema }),
  updateMemberMeal,
);

// NOTE: the old PATCH /:id/plans is gone. Assigning plans moves to Member Plans.

export default router;