import express from "express";
import { 
  getAllCategories, 
  getCategoryByIdController as getCategoryById, 
  getCategoryTreeController as getCategoryTree,
  getAllCoefficientsController as getAllCoefficients 
} from "../controllers/category.controller.js";

const router = express.Router();

router.get("/", getAllCategories);
router.get("/tree", getCategoryTree);
router.get("/:id", getCategoryById);
router.get("/coefficients", getAllCoefficients);

export default router;
