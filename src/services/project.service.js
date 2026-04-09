import { supabase } from "../config/supabase.js";
import { calculate } from "./calculation.service.js";

export async function createProject(userId, name) {

  const { data, error } = await supabase
    .from("projects")
    .insert({
      user_id: userId,
      name
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

// إدخال البيانات
export async function saveProjectDetails(projectId, categoryId, values) {
  console.log('🔍 [SERVICE] Received values:', values);
  console.log('🔍 [SERVICE] Type of values:', typeof values);
  console.log('🔍 [SERVICE] Stringified:', JSON.stringify(values));
  
  const insertPayload = {
    project_id: projectId,
    category_id: categoryId,
    values
  };
  console.log('🔍 [SERVICE] INSERT PAYLOAD:', JSON.stringify(insertPayload));

  const { data, error } = await supabase
    .from("project_details")
    .insert({
      project_id: projectId,
      category_id: categoryId,
      values
    })
    .select()
    .single();
    
  console.log('🔍 [SERVICE] Saved data:', data);

  if (error) throw error;

  // AUTO-CALCULATE after save ✅
  if (data) {
    console.log('🔍 [SERVICE] Auto-calculating for category_id:', categoryId);
    
    const { data: category } = await supabase
      .from('categories')
      .select('slug')
      .eq('category_id', categoryId)
      .single();
    
    if (category && category.slug && data.values) {
      try {
        const results = await calculate(category.slug, data.values);
        
        const { error: updateError } = await supabase
          .from('project_details')
          .update({ results })
          .eq('id', data.id);
          
        if (updateError) {
          console.error('🔍 [SERVICE] Update results failed:', updateError);
        } else {
          console.log('🔍 [SERVICE] Results updated successfully');
          data.results = results; // Include in response
        }
      } catch (calcError) {
        console.error('🔍 [SERVICE] Calculation failed:', calcError.message);
        throw new Error(`Invalid calculation input: ${calcError.message}`);
      }
    }
  }

  return data;
}

// calculation
export async function calculateProject(projectId) {

  const { data: details, error } = await supabase
    .from("project_details")
    .select("*")
    .eq("project_id", projectId)
    .single();

  if (error) throw error;

  if (!details || !details.values || Object.keys(details.values).length === 0) {
    throw new Error("Missing required fields");
  }

  const { data: category } = await supabase
    .from("categories")
    .select("slug")
    .eq("category_id", details.category_id)
    .single();

  const results = await calculate(category.slug, details.values);

  await supabase
    .from("project_details")
    .update({ results })
    .eq("id", details.id);

  return results;
}
// get results
export async function getResults(projectId) {

  const { data } = await supabase
    .from("project_details")
    .select("results")
    .eq("project_id", projectId)
    .single();

  if (!data || !data.results) throw new Error(`No results for project ${projectId}`);
  return data.results;
}

export async function getProjectById(projectId) {
  const { data, error } = await supabase
    .from("projects")
    .select(`
      *,
      project_details (
        *,
        categories!inner (slug, name_en)
      )
    `)
    .eq("project_id", projectId)
    .single();

  if (error || !data) throw new Error(error.message);

  return data;
}


export async function getProjectSummary(projectId) {
  const { data: details, error } = await supabase
    .from('project_details')
    .select('*, categories(name_en)')
    .eq('project_id', projectId);
  
  if (error) throw error;
  
  const totals = {
    total_concrete_m3: 0,
    total_cement_kg: 0,
    total_sand_m3: 0,
    total_gravel_m3: 0,
    total_steel_kg: 0,
    by_category: {}
  };
  
  for (const detail of details) {
    if (detail.results) {
      const volume = detail.results.volume || 0;
      const materials = detail.results.materials || {};
      
      totals.total_concrete_m3 += volume;
      totals.total_cement_kg += materials.cement || 0;
      totals.total_sand_m3 += materials.sand || 0;
      totals.total_gravel_m3 += materials.gravel || 0;
      totals.total_steel_kg += materials.steel || 0;
      
      const catName = detail.categories?.name_en || 'Unknown';
      if (!totals.by_category[catName]) {
        totals.by_category[catName] = { count: 0, concrete_m3: 0 };
      }
      totals.by_category[catName].count++;
      totals.by_category[catName].concrete_m3 += volume;
    }
  }
  
  return { project_id: projectId, ...totals };
}


export async function atomicCalculate(projectId, { category_id, values }) {
  // Save project details
  const { data: saved, error: saveError } = await supabase
    .from('project_details')
    .insert({ project_id: projectId, category_id, values })
    .select()
    .single();
  
  if (saveError) throw saveError;
  
  // Get category slug
  const { data: category } = await supabase
    .from('categories')
    .select('slug')
    .eq('category_id', category_id)
    .single();
  
  if (!category) throw new Error("Category not found for atomic calculate");
  
  // Run calculation
  const results = await calculate(category.slug, values);
  
  // Update with results
  const { data: updated, error: updateError } = await supabase
    .from('project_details')
    .update({ results })
    .eq('id', saved.id)
    .select()
    .single();
  
  if (updateError) throw updateError;
  
  return { input: updated, results };
}



