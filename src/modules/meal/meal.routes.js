// import express from "express";
// import { createMember, getAllMembers ,updateMember} from "./member.controller.js";
// import { memberPhotoUpload } from "../../common/middleware/upload.middleware.js";


// const router = express.Router();

// // "photo" must match the field name used in the frontend FormData
// router.post("/", memberPhotoUpload.single("photo"), createMember);

// router.get("/", getAllMembers);


// router.patch("/:id/plans",updateMember)

// export default router;


import express from "express"

import { getAllMeals,createMeal } from "./meal.controller.js"



const router=express.Router()


router.get("/",getAllMeals)


router.post("/",createMeal)


export default router