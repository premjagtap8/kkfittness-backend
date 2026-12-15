// import express from "express";
// import { createMember, getAllMembers ,updateMember,updateMemberMeal} from "./member.controller.js";
// import { memberPhotoUpload } from "../../common/middleware/upload.middleware.js";


// const router = express.Router();

// // "photo" must match the field name used in the frontend FormData
// router.post("/", memberPhotoUpload.single("photo"), createMember);

// router.get("/", getAllMembers);


// router.patch("/:id/plans",updateMember)


// router.patch("/:id/mealPlan",updateMemberMeal)

// export default router;


import { getAllAttendance,createAttendance } from "./attendance.controller.js"



import express from "express"


const router=express.Router()


router.get("/",getAllAttendance)


router.post("/",createAttendance)


export default router