import GymPlans from "./gymPlans.models.js";
import escapeRegex from "../../common/utils/escapeRegex.js";

// $ne: true (instead of false) so older documents without the field still match
const notDeleted = { isDeleted: { $ne: true } };

const buildFilter = ({ search, isActive } = {}) => {
  const filter = { ...notDeleted };

  if (search) {
    filter.planName = { $regex: escapeRegex(search), $options: "i" };
  }
  if (typeof isActive === "boolean") {
    filter.isActive = isActive;
  }
  return filter;
};

export const create = (data) => GymPlans.create(data);

export const findById = (id) => GymPlans.findOne({ _id: id, ...notDeleted });

// Case-insensitive exact name match (collation avoids regex)
export const findByName = (planName, excludeId = null) => {
  const filter = { planName, ...notDeleted };
  if (excludeId) filter._id = { $ne: excludeId };

  return GymPlans.findOne(filter).collation({ locale: "en", strength: 2 });
};

export const findAll = ({ search, isActive, skip = 0, limit = 10 }) =>
  GymPlans.find(buildFilter({ search, isActive }))
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

export const count = ({ search, isActive }) =>
  GymPlans.countDocuments(buildFilter({ search, isActive }));

export const updateById = (id, data) =>
  GymPlans.findOneAndUpdate(
    { _id: id, ...notDeleted },
    { $set: data },
    { new: true, runValidators: true },
  );

export const softDeleteById = (id) =>
  GymPlans.findOneAndUpdate(
    { _id: id, ...notDeleted },
    { $set: { isDeleted: true, isActive: false } },
    { new: true },
  );