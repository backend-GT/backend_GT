/**
 * CoefficientRepository - Dynamic materials coefficients
 * Fetch dosage/ratios per category & concrete type
 */

import { Op } from 'sequelize';
import { supabase } from '../config/supabase.js';

export class CoefficientRepository {
  /**
   * Get all coefficients
   */
  static async getAllCoefficients() {
    try {
      const { data, error } = await supabase
        .from('coefficients')
        .select('*');

      if (error) throw error;
      if (!data || data.length === 0) throw new Error("No coefficients found");

      return data;
    } catch (error) {
      console.error('[COEFF REPO] getAllCoefficients error:', error);
      throw error;
    }
  }

  /**
   * Get coefficients for category/concrete_type with general fallback
   */
  static async getCoefficients(categorySlug, concreteType = 'general') {
    try {
      // Specific type first
      let { data } = await supabase
        .from('coefficients')
        .select('*')
        .eq('category_slug', categorySlug)
        .eq('concrete_type', concreteType)
        .maybeSingle();

      if (data) return data;

      // Fallback to general
      ({ data } = await supabase
        .from('coefficients')
        .select('*')
        .eq('category_slug', categorySlug)
        .eq('concrete_type', 'general')
        .maybeSingle());

      return data;
    } catch (error) {
      console.error(`[COEFF REPO] Fetch error ${categorySlug}/${concreteType}:`, error);
      return null;
    }
  }

  /**
   * Get waste factors for category
   */
  static async getWasteFactors(categorySlug) {
    try {
      const { data } = await supabase
        .from('waste_factors')
        .select('waste_percent')
        .eq('category_slug', categorySlug)
        .single();

      if (!data?.waste_percent) {
        throw new Error(`Missing waste_percent for category: ${categorySlug}`);
      }
      return data.waste_percent;
    } catch (error) {
      console.error('[COEFF REPO] Waste fetch error:', error);
      throw error;
    }
  }
}

