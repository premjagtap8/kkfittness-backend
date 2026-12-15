// import express from "express";
// import {
//   createProduct,
//   getAllProducts,
//   getProductById,
//   updateProduct,
//   deleteProduct,
// } from "./Product.controller.js";
// import {
//   validateCreateProduct,
//   validateUpdateProduct,
//   validateProductId,
// } from "./Product.validation.js";
// import { verifyToken } from "../../middleware/verifyToken.js";
// import { isAdmin } from "../../middleware/isAdmin.js";
// import { productUpload } from "../../middleware/upload.middleware.js";

// const router = express.Router();

// // POST /api/products          -> add a new product with up to 5 images (admin only)
// router.post(
//   "/",
//    verifyToken,
//    isAdmin,
//   productUpload.array("images", 5),
//   validateCreateProduct,
//   createProduct
// );

// // GET /api/products           -> get all products (public)
// router.get("/", getAllProducts);

// // GET /api/products/:id       -> get one product by id (public)
// router.get("/:id", validateProductId, getProductById);

// // PUT /api/products/:id       -> update a product (admin only)
// router.put(
//   "/:id",
//   verifyToken,
//   isAdmin,
//   validateProductId,
//   productUpload.array("images", 5),
//   validateUpdateProduct,
//   updateProduct
// );

// // DELETE /api/products/:id    -> delete a product (admin only)
// router.delete("/:id", verifyToken, isAdmin, validateProductId, deleteProduct);

// export default router;


import { createGymPlan,getAllGymPlans } from "./gymPlans.controller.js"



import express from "express"


const router=express.Router()



router.post("/",createGymPlan)


router.get("/",getAllGymPlans)


export default router