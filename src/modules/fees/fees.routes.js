// import express from "express";
// import { createMember, getAllMembers ,updateMember} from "./member.controller.js";
// import { memberPhotoUpload } from "../../common/middleware/upload.middleware.js";


// const router = express.Router();

// // "photo" must match the field name used in the frontend FormData
// router.post("/", memberPhotoUpload.single("photo"), createMember);

// router.get("/", getAllMembers);


// router.patch("/:id/plans",updateMember)

// export default router;

import {createFee,getAllFees} from "./fees.controller.js"


import express from "express"


const router=express.Router()


router.post("/",createFee)


router.get("/",getAllFees)


export default router

