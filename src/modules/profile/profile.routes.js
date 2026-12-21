import { Router } from "express";
import fs from "fs/promises";
import * as controller from "./profile.controller.js";
import * as schemas from "./profile.validation.js";
import { validate } from "../../common/middleware/validate.middleware.js";
import { verifyToken, isAdmin } from "../../common/middleware/auth.middleware.js";
import { createUploader } from "../../common/middleware/upload.middleware.js";

const router = Router();

// logo: images only, max 2 MB, frontend field name must be "logo"
const logoUpload = createUploader("profile", { imagesOnly: true, maxFiles: 1, maxSize: 2 * 1024 * 1024 });

router.use(verifyToken);

// any logged-in user can read it (staff need the gym name and logo for the header)
router.get("/", controller.getProfile);

// admin only; multer runs first so the text fields reach validate()
router.put("/", isAdmin, logoUpload.single("logo"), validate({ body: schemas.updateProfileSchema }), controller.updateProfile);

// If anything fails after multer already saved the logo (validation error, database error ...),
// delete the uploaded file again so it does not stay on the disk for nothing.
router.use(async (err, req, res, next) => {
  if (req.file?.path) await fs.unlink(req.file.path).catch(() => {});
  next(err);
});

export default router;