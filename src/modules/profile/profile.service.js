import fs from "fs/promises";
import path from "path";
import * as repo from "./profile.repository.js";
import { findUserById } from "../user/user.repository.js";

const deleteFile = async (relativePath) => {
  if (!relativePath) return;
  try {
    await fs.unlink(path.join(process.cwd(), relativePath));
  } catch {
    // file already gone, nothing to do
  }
};

// email and phone are read-only on the page, so they come from the admin user
export const getProfile = async (currentUser) => {
  const profile = await repo.getProfile();
  const result = profile ? profile.toObject() : {};

  if (currentUser.role === "admin") {
    const admin = await findUserById(currentUser.id);
    if (admin) {
      result.email = admin.email;
      result.phone = admin.mobileNumber;
    }
  }
  return result;
};

export const updateProfile = async (data, file) => {
  const existing = await repo.getProfile();
  const payload = { ...data };
  if (file) payload.logo = `/uploads/profile/${file.filename}`;

  let saved;
  try {
    saved = await repo.upsertProfile(payload);
  } catch (err) {
    if (file) await deleteFile(payload.logo); // don't keep an orphan upload
    throw err;
  }

  if (file && existing?.logo) await deleteFile(existing.logo); // remove the old logo
  return saved;
};