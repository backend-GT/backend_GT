import { supabase } from "../config/supabase.js";
import * as math from 'mathjs';

function isValidUUID(id) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
}

function normalizeValues(values) {
  return Object.fromEntries(
    Object.entries(values || {}).map(([k, v]) => [k.toLowerCase(), parseFloat(v || 0)])
  );
}

async function getCategoryFields(formulaId) {
  const { data: fields } = await supabase
    .from('field_definitions')
    .select('*')
    .eq('formula_id', formulaId);
  return fields || [];
}

async function validateCategoryInputs(categoryId, normalizedInputs) {
  console.log(`[CALC-VAL] Validating category_id: ${categoryId}`);
  
  const { data: formulas } = await supabase
    .from('formulas')
    .select('formula_id')
    .eq('category_id', categoryId);
  
  if (!formulas?.length) {
    console.log(`[CALC-VAL] No formulas for ${categoryId}, skip validation`);
    return;
  }
  
  const formulaIds = formulas.map(f => f.formula_id);
  const { data: allFieldsRaw } = await supabase
    .from('field_definitions')
    .select('*')
    .in('formula_id', formulaIds);
  
  console.log(`[CALC-VAL] Category ${categoryId} | Formulas: ${formulas.length} | Fields: ${allFieldsRaw?.length || 0}`);
  
  const requiredFields = new Set();
  for (const field of allFieldsRaw || []) {
    const key = field.label_en.toLowerCase().replace(/\s+/g, '_');
    if (field.field_id && field.field_id.length <= 3) {
      key = field.field_id.toLowerCase();
    }
    if (field.required && !(key in normalizedInputs)) {
      requiredFields.add(key);
    }
  }
  
  if (requiredFields.size) {
    throw new Error(`Missing required fields: ${Array.from(requiredFields).join(', ')}`);
  }
}

export async function calculate(categoryIdOrSlug, userValues) {
  console.log(`CALC | input: "${categoryIdOrSlug}" | values:`, userValues);
  
  let categoryId = categoryIdOrSlug?.trim();
  if (!categoryId) throw new Error('category_id or slug required');

  if (!isValidUUID(categoryId)) {
    const { data: cat } = await supabase
      .from('categories')
      .select('category_id')
      .eq('slug', categoryId)
      .single();
    if (!cat) throw new Error(`Category/slug not found: ${categoryIdOrSlug}`);
    categoryId = cat.category_id;
  }

  const normalizedInputs = normalizeValues(userValues);
  await validateCategoryInputs(categoryId, normalizedInputs);

// Fetch ALL formulas for category (multi)
  console.log(`[CALC] Computing for category_id: ${categoryId}`);
  const { data: formulas, error } = await supabase
    .from('formulas')
    .select('*')
    .eq('category_id', categoryId);
  
  console.log(`[CALC] Category ID: ${categoryId} | Formulas Found: ${formulas?.length || 0}`);

  if (error || !formulas?.length) {
    throw new Error(`No formulas for category_id: ${categoryId}`);
  }

  // Multi-formula calculation
  const results = [];
  for (const f of formulas) {
    try {
      const fields = await getCategoryFields(f.formula_id);
      if (!fields.length) {
        results.push({ label: f.output_label_en.toLowerCase(), error: 'No fields linked' });
        continue;
      }

      const context = { ...normalizedInputs };
      fields.forEach(field => {
        const label = field.label_en.toLowerCase();
        context[label] = normalizedInputs[label] ?? parseFloat(field.default_value || 0);
      });

      const lowerExpr = f.expression.toLowerCase();
      const value = math.evaluate(lowerExpr, context);
      if (isNaN(value)) throw new Error('Invalid calculation input: NaN result');

      results.push({
        label: f.output_label_en.toLowerCase(),
        value: parseFloat(value.toFixed(2))
      });
    } catch (e) {
      throw new Error(`Invalid calculation input for ${f.output_label_en.toLowerCase()}: ${e.message}`);
    }
  }

  console.log('Multi-results:', results);
  return { results };
}

