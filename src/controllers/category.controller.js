import { 
  getCategories, 
  getCategoryById, 
  getCategoryTree,
  getAllCoefficients 
} from "../services/category.service.js";
import { errorResponse } from "../utils/errorHandler.js";

export async function getAllCategories(req, res) {
  try {
    const data = await getCategories();
    res.json({ success: true, data });
  } catch (err) {
    errorResponse(res, err);
  }
}

export async function getCategoryByIdController(req, res) {
  try {
    const { id } = req.params;
    const data = await getCategoryById(id);
    res.json({ success: true, data });
  } catch (err) {
    errorResponse(res, err);
  }
}

export async function getCategoryTreeController(req, res) {
  try {
    const data = await getCategoryTree();
    res.json({ success: true, data });
  } catch (err) {
    errorResponse(res, err);
  }
}

export async function getAllCoefficientsController(req, res) {
  try {
    const data = await getAllCoefficients();
    res.json({ success: true, data });
  } catch (err) {
    errorResponse(res, err);
  }
}
