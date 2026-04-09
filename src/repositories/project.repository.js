/**
 * ProjectRepository - UNIFIED SUPABASE JSONB ✅
 * All operations use project_details.values JSONB column
 * LEGACY Sequelize code removed
 */

import { supabase } from '../../config/supabase.js';

/**
 * Get project inputs as flat object from JSONB values
 */
export async function getProjectInputs(projectId) {
  try {
    const { data: details, error } = await supabase
      .from('project_details')
      .select('values')
      .eq('project_id', projectId)
      .throwOnError();

    if (!details || details.length === 0) {
      throw new Error(`No inputs found for project ${projectId}`);
    }

    // Merge all values objects
    const allValues = {};
    for (const detail of details) {
      Object.assign(allValues, detail.values || {});
    }

    // Convert numbers
    Object.keys(allValues).forEach(key => {
      if (typeof allValues[key] === 'string' && !isNaN(allValues[key])) {
        allValues[key] = Number(allValues[key]);
      }
    });

    return allValues;
  } catch (error) {
    console.error('[PROJECT REPO] getProjectInputs error:', error);
    throw error;
  }
}

/**
 * Find project by ID (basic info)
 */
export async function findById(projectId) {
  try {
    const { data: project, error } = await supabase
      .from('projects')
      .select('id, name, user_id, created_at')
      .eq('id', projectId)
      .single();

    if (error || !project) {
      throw new Error(`Project ${projectId} not found`);
    }

    return project;
  } catch (error) {
    console.error('[PROJECT REPO] findById error:', error);
    throw error;
  }
}

/**
 * Create new project
 */
export async function create(projectData) {
  try {
    const { data, error } = await supabase
      .from('projects')
      .insert(projectData)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('[PROJECT REPO] create error:', error);
    throw error;
  }
}

/**
 * Save project details (JSONB values)
 */
export async function saveProjectDetails(projectId, categoryId, values) {
  try {
    const { data, error } = await supabase
      .from('project_details')
      .upsert({ 
        project_id: projectId, 
        category_id: categoryId, 
        values 
      }, { onConflict: 'project_id,category_id' })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('[PROJECT REPO] saveProjectDetails error:', error);
    throw error;
  }
}

/**
 * Get fields by category (for validation)
 */
export async function getFieldsByCategory(categoryId) {
  try {
    console.log(`[REPO] Getting fields for category_id: ${categoryId}`);
    
    const { data: formulas } = await supabase
      .from('formulas')
      .select('formula_id')
      .eq('category_id', categoryId);

    if (!formulas || formulas.length === 0) {
      throw new Error(`No formulas for category_id: ${categoryId}`);
    }

    console.log(`[REPO] Category ID: ${categoryId} | Formulas Found: ${formulas.length}`);

    // Aggregate ALL unique fields from ALL formulas
    const formulaIds = formulas.map(f => f.formula_id);
    const { data: allFieldsRaw } = await supabase
      .from('field_definitions')
      .select('*')
      .in('formula_id', formulaIds);

    console.log(`[REPO] Fields batch query returned: ${allFieldsRaw?.length || 0}`);

    const allFieldsMap = new Map();

    for (const field of (allFieldsRaw || [])) {
      let fieldName = field.label_en.toLowerCase().replace(/\s+/g, '_');
      if (field.field_id && field.field_id.length <= 3) {
        fieldName = field.field_id.toLowerCase();
      }
      
      // Unique by fieldName, prefer required
      const existing = allFieldsMap.get(fieldName);
      if (!existing || field.required) {
        allFieldsMap.set(fieldName, field);
      }
    }

    const allFields = Array.from(allFieldsMap.values());
    console.log(`[REPO] Unique Fields Mapped: ${allFields.length}`);
    
    return allFields;
  } catch (error) {
    console.error('[PROJECT REPO] getFieldsByCategory error:', error);
    throw error;
  }
}

/**
 * Get project summary (details count, categories)
 */
export async function getProjectSummary(projectId) {
  try {
    const { data, error } = await supabase
      .from('project_details')
      .select('category_id, values')
      .eq('project_id', projectId);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('[PROJECT REPO] getProjectSummary error:', error);
    throw error;
  }
}

// Export class interface for backward compatibility
export class ProjectRepository {
  static async getProjectInputs(projectId) { return getProjectInputs(projectId); }
  static async findById(projectId) { return findById(projectId); }
  static async create(projectData) { return create(projectData); }
  static async saveProjectDetails(projectId, categoryId, values) { 
    return saveProjectDetails(projectId, categoryId, values); 
  }
  static async getFieldsByCategory(categoryId) { return getFieldsByCategory(categoryId); }
  static async getProjectSummary(projectId) { return getProjectSummary(projectId); }
}
