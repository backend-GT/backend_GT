/**
 * CategoryRepository - Person 1: Data Layer
 * Handles category data access with error handling
 * Note: Requires Category model (add if needed)
 */

import { supabase } from '../../config/supabase.js';

export class CategoryRepository {
  /**
   * Get all categories (via unique fields or add Category model)
   */
  static async findAll() {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('category_id, name_en, name_ar, slug, parent_id')
        .eq('is_active', true)
        .order('name_en');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('[CATEGORY REPO] findAll failed:', error);
      throw new Error(`Failed to fetch categories: ${error.message}`);
    }
  }

  /**
   * Find category by ID (fields count)
   */
  static async findById(id) {
    try {
      const { data: category, error: catError } = await supabase
        .from('categories')
        .select('category_id, name_en, name_ar, slug')
        .eq('category_id', id)
        .single();

      if (catError || !category) throw new Error(`Category ${id} not found`);

      // Get field count via field_definitions
      const { data: formula } = await supabase
        .from('formulas')
        .select('formula_id')
        .eq('category_id', id)
        .single();

      let fieldCount = 0;
      let fields = [];
      if (formula) {
        const { count } = await supabase
          .from('field_definitions')
          .select('*', { count: 'exact', head: true })
          .eq('formula_id', formula.formula_id);
        fieldCount = count;
        
        // Optional: fetch fields
        const { data: fieldData } = await supabase
          .from('field_definitions')
          .select('label_en, label_ar, required, field_type_id')
          .eq('formula_id', formula.formula_id);
        fields = fieldData || [];
      }

      return { 
        ...category,
        fieldCount, 
        fields 
      };
    } catch (error) {
      console.error('[CATEGORY REPO] findById failed:', error);
      throw error;
    }
  }

  /**
   * Create new category (placeholder - add Category model for full CRUD)
   */
  static async create(categoryData) {
    try {
      // TODO: Implement with Category model
      console.warn('[CATEGORY REPO] create placeholder - add Category model');
      return { id: Date.now(), ...categoryData };
    } catch (error) {
      console.error('[CATEGORY REPO ERROR] create failed:', error);
      throw error;
    }
  }

  /**
   * Get hierarchical category tree using parent_id
   */
  static async getTree() {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('name_en');

      if (error) throw error;
      if (!data || data.length === 0) throw new Error('No active categories found');

      // Build tree
      const map = {};
      const tree = [];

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
    } catch (error) {
      console.error('[CATEGORY REPO ERROR] getTree failed:', error);
      throw new Error(`Failed to fetch category tree: ${error.message}`);
    }
  }
}

