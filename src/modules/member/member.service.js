import fs from "fs/promises";
import path from "path";
import * as memberRepository from "./member.repository.js";
import * as memberPlanRepository from "../memberPlans/memberPlans.repository.js";
import ApiError from "../../common/utils/ApiError.js";
import { generateCode, CODE_CONFIG } from "../../common/utils/generateCode.js";

// ---------- helpers ----------

const assertPhoneIsFree = async (phone, excludeId = null) => {
  const existing = await memberRepository.findByPhone(phone, excludeId);
  if (existing) {
    throw new ApiError(
      409,
      `A member with phone ${phone} already exists (${existing.memberCode})`,
      "PHONE_EXISTS",
    );
  }
};

// Deletes a stored photo like "/uploads/members/abc.jpg". Never throws:
// a missing file must not break the request.
const removePhotoFile = async (photoPath) => {
  if (!photoPath || !photoPath.startsWith("/uploads/members/")) return;
  try {
    await fs.unlink(path.join(process.cwd(), photoPath));
  } catch {
    // already gone, ignore
  }
};

// ---------- use cases ----------

// `photo` is the stored path ("/uploads/members/..."), or "" when no photo was sent
export const createMember = async (data, photo = "") => {
  await assertPhoneIsFree(data.phone);

  const memberCode = await generateCode(CODE_CONFIG.MEMBER);

  return memberRepository.create({ ...data, memberCode, photo });
};

export const getMembers = async ({ search, status, planId, page, limit }) => {
  const skip = (page - 1) * limit;

  // "All Plans" dropdown: only members with an active assignment of that plan
  let ids;
  if (planId) {
    ids = await memberPlanRepository.findMemberIdsWithActivePlan(planId);
    if (ids.length === 0) {
      return { items: [], pagination: { page, limit, total: 0, totalPages: 0 } };
    }
  }

  const [members, total] = await Promise.all([
    memberRepository.findAll({ search, status, ids, skip, limit }),
    memberRepository.count({ search, status, ids }),
  ]);

  // "Active Plans" and "Expires" columns
  const summary = await memberPlanRepository.getActiveSummaryForMembers(
    members.map((member) => member._id),
  );

  const items = members.map((member) => {
    const plans = summary.get(String(member._id));
    return {
      ...member,
      activePlansCount: plans ? plans.count : 0,
      expiresOn: plans ? plans.expiresOn : null,
    };
  });

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getMemberById = async (id) => {
  const member = await memberRepository.findById(id);
  if (!member) {
    throw new ApiError(404, "Member not found", "MEMBER_NOT_FOUND");
  }
  return member;
};

export const updateMember = async (id, data, photo = "") => {
  const existing = await getMemberById(id);

  if (Object.keys(data).length === 0 && !photo) {
    throw new ApiError(400, "Send at least one field to update", "NOTHING_TO_UPDATE");
  }

  if (data.phone && data.phone !== existing.phone) {
    await assertPhoneIsFree(data.phone, id);
  }

  const changes = { ...data };
  if (photo) changes.photo = photo;

  const updated = await memberRepository.updateById(id, changes);

  // New photo saved, so the previous one is no longer needed
  if (photo && existing.photo) {
    await removePhotoFile(existing.photo);
  }

  return updated;
};

export const deleteMember = async (id) => {
  const member = await memberRepository.softDeleteById(id);
  if (!member) {
    throw new ApiError(404, "Member not found", "MEMBER_NOT_FOUND");
  }
  return member;
};

// Used by the Meal Plans module: PATCH /api/members/:id/mealPlan
export const updateMemberMealPlan = async (id, mealId) => {
  await getMemberById(id);
  return memberRepository.updateById(id, { mealPlan: mealId });
};