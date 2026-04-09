import dotenv from 'dotenv';
dotenv.config();

export const ENV = {
  PORT: process.env.PORT || 3000,
  SUPABASE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY, // يجب أن يتطابق الاسم مع ما في ملف .env
};