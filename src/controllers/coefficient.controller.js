import { CoefficientRepository } from "../repositories/coefficient.repository.js";
import { errorResponse } from "../utils/errorHandler.js";

export async function getAllCoefficients(req, res) {
  try {
    const data = await CoefficientRepository.getAllCoefficients();
    res.json({ success: true, data });
  } catch (err) {
    errorResponse(res, err);
  }
}


