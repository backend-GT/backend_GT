import { supabase } from "./src/config/supabase.js";

async function seed() {
  try {
    console.log("🚀 Seeding database...");

    // 🧹 تنظيف (اختياري)
    await supabase.from("project_details").delete().neq("id", "0");
    await supabase.from("projects").delete().neq("project_id", "0");
    await supabase.from("categories").delete().neq("category_id", "0");
    await supabase.from("users").delete().neq("id", "0");
    // 🧹 حذف المستخدم إذا موجود
    await supabase
     .from("users")
    .delete()
    .eq("email", "test@test.com");
    // =========================
    // 👤 USER
    // =========================
    const { data: user, error: userError } = await supabase
      .from("users")
      .insert({
        name: "Test User",
        email: "test@test.com",
        password: "123456",
        role: "CLIENT" // ✅ مهم حسب ENUM
      })
      .select()
      .single();

    if (userError) {
      console.error("❌ USER ERROR:", userError.message);
      return;
    }

    console.log("✅ User created:", user.id);

    // =========================
    // 🌳 ROOT CATEGORY
    // =========================
    const { data: root, error: rootError } = await supabase
      .from("categories")
      .insert({
        slug: "grand_travaux",
        name_en: "Grand Travaux",
        name_ar: "الأشغال الكبرى",
        is_active: true
      })
      .select()
      .single();

    if (rootError) {
      console.error("❌ ROOT ERROR:", rootError.message);
      return;
    }

    console.log("✅ Root created:", root.category_id);

    // =========================
    // 🏗 FOUNDATION
    // =========================
    const { data: foundation, error: foundationError } = await supabase
      .from("categories")
      .insert({
        slug: "foundation",
        name_en: "Foundation",
        name_ar: "الأساسات",
        parent_id: root.category_id,
        is_active: true
      })
      .select()
      .single();

    if (foundationError) {
      console.error("❌ FOUNDATION ERROR:", foundationError.message);
      return;
    }

    console.log("✅ Foundation created:", foundation.category_id);

    // =========================
    // 🧱 SEMELLE
    // =========================
    const { data: semelle, error: semelleError } = await supabase
      .from("categories")
      .insert({
        slug: "foundation_semelle",
        name_en: "Semelle",
        name_ar: "سميلة",
        parent_id: foundation.category_id,
        is_active: true
      })
      .select()
      .single();

    if (semelleError) {
      console.error("❌ SEMELLE ERROR:", semelleError.message);
      return;
    }

    // =========================
    // 🧱 RADIER
    // =========================
    const { data: radier, error: radierError } = await supabase
      .from("categories")
      .insert({
        slug: "foundation_radier",
        name_en: "Radier",
        name_ar: "رادييه",
        parent_id: foundation.category_id,
        is_active: true
      })
      .select()
      .single();

    if (radierError) {
      console.error("❌ RADIER ERROR:", radierError.message);
      return;
    }

    // =========================
    // 🚜 EXCAVATION
    // =========================
    const { data: excavation, error: excavationError } = await supabase
      .from("categories")
      .insert({
        slug: "excavation",
        name_en: "Excavation",
        name_ar: "الحفر",
        parent_id: root.category_id,
        is_active: true
      })
      .select()
      .single();

    if (excavationError) {
      console.error("❌ EXCAVATION ERROR:", excavationError.message);
      return;
    }

    console.log("✅ Categories created");

    // =========================
    // 🏁 FINAL OUTPUT
    // =========================
    console.log("==== 🎉 SEED DONE ====");
    console.log("USER_ID:", user.id);
    console.log("SEMELLE_ID:", semelle.category_id);
    console.log("RADIER_ID:", radier.category_id);
    console.log("EXCAVATION_ID:", excavation.category_id);

  } catch (err) {
    console.error("💥 SEED GLOBAL ERROR:", err.message);
  }
}

seed();