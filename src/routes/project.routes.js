import express from "express";
import {
  create,
  saveDetails,
  calculate,
  results,
  getProjectByIdController as getProjectById,
  getProjectSummaryController as getProjectSummary,
  atomicCalculateController as atomicCalculate
} from "../controllers/project.controller.js";

const router = express.Router();

router.post("/", create);
router.get("/:projectId", getProjectById);
router.post("/:projectId/details", saveDetails);
router.post("/:projectId/calculate", calculate);
router.get("/:projectId/results", results);
router.get("/:projectId/summary", getProjectSummary);
router.post("/:projectId/calculate/atomic", atomicCalculate);

export default router;
