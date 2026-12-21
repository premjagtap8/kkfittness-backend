

import Counter from "../models/counter.model.js";

// Atomically increments the counter for `key` and returns the new number.
// Safe when two requests arrive at the same time.
export const getNextSequence = async (key) => {
  const counter = await Counter.findOneAndUpdate(
    { key },
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
  return counter.seq;
};

// generateCode({ key: "member", prefix: "GYM", pad: 4 })  ->  "GYM0001"
export const generateCode = async ({ key, prefix, pad = 4 }) => {
  const seq = await getNextSequence(key);
  return `${prefix}${String(seq).padStart(pad, "0")}`;
};

// Ready-made configs so every module generates codes the same way.
//   const memberCode = await generateCode(CODE_CONFIG.MEMBER);  // GYM0001
//   const feeNumber  = await generateCode(CODE_CONFIG.FEE);     // FEE-00001
export const CODE_CONFIG = {
  MEMBER: { key: "member", prefix: "GYM", pad: 4 },
  FEE: { key: "fee", prefix: "FEE-", pad: 5 },
};