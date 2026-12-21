import Meal from "./meal.model.js";
import escapeRegex from "../../common/utils/escapeRegex.js";

const MEMBER_FIELDS = "fullName phone email memberCode";

export const create = (data) => Meal.create(data);

export const findById = (id) => Meal.findById(id).populate("member", MEMBER_FIELDS);

// memberIds = members whose name/phone matched the search text
export const findAll = ({ search, memberId, memberIds = [] }) => {
  const filter = {};
  if (memberId) filter.member = memberId;
  if (search) {
    filter.$or = [
      { title: { $regex: escapeRegex(search), $options: "i" } },
      { member: { $in: memberIds } },
    ];
  }
  return Meal.find(filter).populate("member", MEMBER_FIELDS).sort({ createdAt: -1 });
};

export const findLatestByMember = (memberId) =>
  Meal.findOne({ member: memberId }).sort({ createdAt: -1 });

export const updateById = (id, data) =>
  Meal.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true })
    .populate("member", MEMBER_FIELDS);

export const deleteById = (id) => Meal.findByIdAndDelete(id);