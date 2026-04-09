import { z } from 'zod';
import { supabase } from '../config/supabase.js';

/**
 * Map field_type_id to Zod schema
 */
const typeMap = {
'NUMBER': (required) => required ? z.number().min(0).refine(val => typeof val === 'number' && !isNaN(val), { message: 'All inputs must be numbers only.' }) : z.number().min(0).optional().refine(val => typeof val === 'number' && !isNaN(val), { message: 'All inputs must be numbers only.' }),
  'TEXT': (required) => required ? z.string().min(1) : z.string().optional(),
  'BOOLEAN': (required) => required ? z.boolean() : z.boolean().optional(),
  'SELECT': (required) => required ? z.string().min(1) : z.string().optional()
  // Add more types as needed
};

/**
 * Fetch dynamic fields and build Zod schema
 */
export async function getDynamicSchema(categoryIdOrSlug) {
  if (!categoryIdOrSlug || !categoryIdOrSlug.trim()) {
    throw new Error("category_id is required for dynamic validation");
  }
  // Convert slug to category_id if needed (backward compatibility)
  let categoryId = categoryIdOrSlug;
  if (typeof categoryIdOrSlug === 'string' && !categoryIdOrSlug.includes('-') && categoryIdOrSlug.length < 36) {
    const { data: category, error: catError } = await supabase
      .from('categories')
      .select('category_id')
      .eq('slug', categoryIdOrSlug)
      .maybeSingle();
    if (catError || !category) {
      throw new Error(`Category not found: ${categoryIdOrSlug}`);
    }
    categoryId = category.category_id;
  }

  // Get ALL formulas and aggregate UNIQUE fields
  console.log(`[ZOD] Validating category_id: ${categoryId}`);
  
  const { data: formulas, error: formulasError } = await supabase
    .from('formulas')
    .select('formula_id')
    .eq('category_id', categoryId);

  if (formulasError || !formulas || formulas.length === 0) {
    throw new Error(`No formulas for category_id: ${categoryId}`);
  }

  console.log(`[ZOD] Category ID: ${categoryId} | Formulas Found: ${formulas.length}`);

  // Aggregate ALL unique fields from ALL formulas
  const allFieldsMap = new Map(); // key: fieldName → field (merge required)

  const formulaIds = formulas.map(f => f.formula_id);
  const { data: allFieldsRaw, error: fieldsError } = await supabase
    .from('field_definitions')
    .select('*')
    .in('formula_id', formulaIds);

  if (fieldsError) {
    console.log(`[ZOD] Fields query error for ${categoryId}:`, fieldsError);
  }

  for (const field of (allFieldsRaw || [])) {
    let fieldName = field.label_en.toLowerCase().replace(/\s+/g, '_');
    if (field.field_id && field.field_id.length <= 3) {
      fieldName = field.field_id.toLowerCase();
    }
    
    // Merge: if exists, keep if more required
    const existing = allFieldsMap.get(fieldName);
    if (!existing || field.required) {
      allFieldsMap.set(fieldName, field);
    }
  }

  const allFields = Array.from(allFieldsMap.values());
  console.log(`[ZOD] Category ID: ${categoryId} | Formulas Found: ${formulas.length} | Unique Fields Mapped: ${allFields.length}`);
  
  if (allFields.length === 0) {
    console.log(`[ZOD] No fields found, allowing empty schema for category ${categoryId}`);
    return z.object({});
  }

  const shape = {};
  console.log('🔍 [ZOD] Building schema for fields:', allFields.map(f => f.label_en));
  for (const field of allFields) {
    // Primary key from label_en
    let fieldName = field.label_en.toLowerCase().replace(/\s+/g, '_');
    // Fallback: use field_id if available (L/W/D style)
    if (field.field_id && field.field_id.length <= 3) {
      fieldName = field.field_id.toLowerCase();
      console.log(`🔍 [ZOD] Using field_id fallback: ${field.field_id}`);
    }
    console.log(`🔍 [ZOD] Field: ${field.label_en} → ${fieldName} (required: ${field.required})`);
    const validator = typeMap[field.field_type_id] || ((req) => z.any());
    shape[fieldName] = validator(field.required);
  }

  console.log(`[DEBUG] Zod Schema for category ${categoryIdOrSlug} expects these keys:`, Object.keys(shape));
  return z.object(shape);
}

/**
 * Validate request body with dynamic schema
 */
export async function validateDynamicBody(reqBody, categorySlug) {
  if (!categorySlug || !categorySlug.trim()) {
    throw new Error("category_id is required for dynamic validation");
  }
  const schema = await getDynamicSchema(categorySlug);
  return schema.parse(reqBody);
}

