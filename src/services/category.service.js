import { supabase } from "../config/supabase.js";

export async function getCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("*");

  if (error) throw error;

  return data;
}

export async function getCategoryById(id) {
  const { data: flatData, error } = await supabase
    .from("categories")
    .select("*");

  if (error) throw error;

  if (!flatData || flatData.length === 0) throw new Error("No categories found");

  // Build full tree
  const map = {};
  const roots = [];
  flatData.forEach(cat => map[cat.category_id] = { ...cat, children: [] });
  flatData.forEach(cat => {
    if (cat.parent_id && map[cat.parent_id]) {
      map[cat.parent_id].children.push(map[cat.category_id]);
    } else {
      roots.push(map[cat.category_id]);
    }
  });

  // Find category and its subtree recursively
  function findCategoryWithChildren(cats, targetId) {
    for (const cat of cats) {
      if (cat.category_id === targetId) return cat;
      const found = findCategoryWithChildren(cat.children, targetId);
      if (found) return found;
    }
    return null;
  }

  const category = findCategoryWithChildren(roots, id);
  if (!category) throw new Error(`Category ${id} not found`);

  return category;
}


export async function getCategoryTree() {
  try {
    // Try repository first (direct DB tree)
    const CategoryRepository = (await import('../repositories/category.repository.js')).CategoryRepository;
    return await CategoryRepository.getTree();
  } catch (repoError) {
    console.warn('CategoryRepository.getTree failed, using fallback:', repoError.message);
    
    // Fallback: direct Supabase
    const { data, error } = await supabase
      .from("categories")
      .select("*");

    if (error) throw error;
    if (!data || data.length === 0) throw new Error("No categories found for tree");

    // Client-side tree build
    const tree = [];
    const map = {};

    data.forEach(cat => {
      map[cat.category_id] = { ...cat, children: [] };
    });

    data.forEach(cat => {
      if (cat.parent_id && map[cat.parent_id]) {
        map[cat.parent_id].children.push(map[cat.category_id]);
      } else {
        tree.push(map[cat.category_id]);
      }
    });

    return tree;
  }
}

export async function getAllCoefficients() {
  const { data, error } = await supabase
    .from("coefficients")
    .select("*");

  if (error) throw error;
  if (!data || data.length === 0) throw new Error("No coefficients found");

  return data;
}
