import express from "express";
import { getAllCoefficients } from "../controllers/coefficient.controller.js";

const router = express.Router();

router.get("/", getAllCoefficients);

export default router;

