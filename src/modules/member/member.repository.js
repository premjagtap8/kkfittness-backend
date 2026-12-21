import Member from "./member.model.js";
import escapeRegex from "../../common/utils/escapeRegex.js";

// $ne: true (instead of false) so older documents without the field still match
const notDeleted = { isDeleted: { $ne: true } };

const buildFilter = ({ search, status, ids } = {}) => {
  const filter = { ...notDeleted };

  if (status) {
    filter.status = status;
  }

  // Only these members (used by the "All Plans" filter)
  if (ids) {
    filter._id = { $in: ids };
  }

  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [
      { fullName: regex },
      { phone: regex },
      { email: regex },
      { memberCode: regex },
    ];
  }
  return filter;
};

export const create = (data) => Member.create(data);

export const findById = (id) => Member.findOne({ _id: id, ...notDeleted });

export const findByPhone = (phone, excludeId = null) => {
  const filter = { phone, ...notDeleted };
  if (excludeId) filter._id = { $ne: excludeId };

  return Member.findOne(filter);
};

// Returns plain objects (lean) so the service can add the plan columns to them
export const findAll = ({ search, status, ids, skip = 0, limit = 10 }) =>
  Member.find(buildFilter({ search, status, ids }))
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

export const count = ({ search, status, ids }) =>
  Member.countDocuments(buildFilter({ search, status, ids }));

// Ids of the members matching a search. Used by Member Plans to search by member.
export const findIds = async ({ search }) => {
  const members = await Member.find(buildFilter({ search })).select("_id").lean();
  return members.map((member) => member._id);
};

export const updateById = (id, data) =>
  Member.findOneAndUpdate(
    { _id: id, ...notDeleted },
    { $set: data },
    { new: true, runValidators: true },
  );

export const softDeleteById = (id) =>
  Member.findOneAndUpdate(
    { _id: id, ...notDeleted },
    { $set: { isDeleted: true } },
    { new: true },
  );