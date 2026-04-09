
// DEPRECATED: hardcoded validation removed - use dynamicZod only
// import {
//   validateFoundation,
//   validateExcavation
// } from "../utils/validation.js";

import {
  validateDynamicBody
} from "../utils/dynamicZod.js";
import { z } from 'zod';

import {
  createProject,
  saveProjectDetails,
  calculateProject,
  getResults,
  getProjectById,
  getProjectSummary,
  atomicCalculate
} from "../services/project.service.js";

import { errorResponse } from "../utils/errorHandler.js";

// create
export async function create(req, res) {
  try {
    const { user_id, name } = req.body;

    const data = await createProject(user_id, name);

    res.json({ success: true, data });
  } catch (err) {
    errorResponse(res, err);
  }
}

// save values
export async function saveDetails(req, res) {
  console.log('🔍 [CONTROLLER] Raw body:', req.body);
  console.log('🔍 [CONTROLLER] category_id:', req.body.category_id);
  console.log('🔍 [CONTROLLER] values:', req.body.values);
  
  try {
    const { projectId } = req.params;
    const { category_id, values: rawValues } = req.body;
    
    if (!category_id) {
      return res.status(400).json({
        success: false,
        message: 'category_id is required'
      });
    }
    
    console.log('🔍 [CONTROLLER] Destructured values:', rawValues);
    console.log('[DEBUG] Incoming rawValues keys:', Object.keys(rawValues).map(k => k.toLowerCase()));

    // Case-insensitive transform
    const normalizedValues = {};
    Object.entries(rawValues).forEach(([key, value]) => {
      normalizedValues[key.toLowerCase()] = value;
    });

    console.log('Controller received values:', rawValues);
    console.log('Normalized values:', normalizedValues);

    // Zod dynamic validation (ALONGSIDE existing)
    const validatedValues = await validateDynamicBody(normalizedValues, category_id);

    console.log('Controller validated values:', validatedValues);
    
    if (!validatedValues || Object.keys(validatedValues).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed - no values returned. Check field names match field_definitions.label_en'
      });
    }

    // ✅ Dynamic validation complete - no hardcoded checks needed
    
    const data = await saveProjectDetails(projectId, category_id, validatedValues);

    res.json({ success: true, data });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: err.errors.map(e => e.message).join(', ') || 'يجب أن تكون جميع المدخلات أرقاماً فقط'
      });
    }
    errorResponse(res, err);
  }
}

// calculate
export async function calculate(req, res) {
  try {
    const { projectId } = req.params;
    if (!projectId) {
      return res.status(400).json({ success: false, message: 'projectId is required' });
    }
    const data = await calculateProject(projectId);
    res.json({ success: true, data });
  } catch (err) {
    const msg = err.message.includes('Missing') || err.message.includes('NaN') || err.message.includes('Invalid') 
      ? err.message 
      : 'Invalid calculation input';
    res.status(400).json({ success: false, message: msg });
  }
}

// results
export async function results(req, res) {
  try {
    const { projectId } = req.params;
    if (!projectId) {
      return res.status(400).json({ success: false, message: 'projectId is required' });
    }
    const data = await getResults(projectId);
    res.json({ success: true, data });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Missing required fields or invalid calculation input' });
  }
}

export async function getProjectByIdController(req, res) {
  try {
    const { projectId } = req.params;
    console.log(projectId)
    const data = await getProjectById(projectId);
    res.json({ success: true, data });
  } catch (err) {
    errorResponse(res, err);
  }
}

export async function getProjectSummaryController(req, res) {
  try {
    const { projectId } = req.params;
    const data = await getProjectSummary(projectId);
    res.json({ success: true, data });
  } catch (err) {
    errorResponse(res, err);
  }
}

export async function atomicCalculateController(req, res) {
  try {
    const { projectId } = req.params;
    const { category_id, values } = req.body;
    if (!category_id || !values || Object.keys(values).length === 0) {
      return res.status(400).json({ success: false, message: 'category_id and non-empty values are required' });
    }
    const data = await atomicCalculate(projectId, { category_id, values });
    res.json({ success: true, data });
  } catch (err) {
    const msg = err.message.includes('Missing') || err.message.includes('NaN') || err.message.includes('Invalid') 
      ? err.message 
      : 'Invalid calculation input';
    res.status(400).json({ success: false, message: msg });
  }
}
