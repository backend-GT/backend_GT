import { createClient } from "@supabase/supabase-js";
import { ENV } from "./env.js";

export const supabase = createClient(
  ENV.SUPABASE_URL,
  ENV.SUPABASE_KEY // تم التغيير من SERVICE_ROLE_KEY إلى KEY ليطابق ما عرفتيه في ملف env.js
);