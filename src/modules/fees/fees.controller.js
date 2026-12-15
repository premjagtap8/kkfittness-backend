import Member from "../member/member.model.js";
import Fees from "./fees.model.js";

export const createFee = async (req, res) => {
  try {
    const { memberId, gymPlan, paidAmount, paymentMode, dueDate, notes } =
      req.body;

    const member = await Member.findById(memberId);
    if (!member) {
      return res
        .status(404)
        .json({ success: false, message: "Member not found" });
    }

    const entry = member.gymPlans.find(
      (item) => String(item.gymPlan) === gymPlan,
    );
    if (!entry) {
      return res
        .status(400)
        .json({ success: false, message: "Plan not found for this member" });
    }

    // calculated on the server, so the client can't change the amount
    const totalAmount = entry.price - (entry.discount ?? 0);

    if (paidAmount < 0 || paidAmount > totalAmount) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid paid amount" });
    }

    const feeRecord = await Fees.create({
      gymPlan,
      totalAmount,
      paidAmount,
      paymentMode,
      dueDate,
      notes,
    });

    await Member.findByIdAndUpdate(memberId, {
      $push: { fees: feeRecord._id },
    });

    return res.status(201).json({
      success: true,
      message: "Fee record is created",
      data: feeRecord,
    });
  } catch (error) {
    console.error("createFee error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllFees = async (req, res) => {
  try {
    const fees = await Fees.find().sort({ _id: -1 });

    return res.status(200).json({ success: true, data: fees });
  } catch (error) {
    console.error("getAllFees error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};