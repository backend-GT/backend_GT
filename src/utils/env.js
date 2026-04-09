export const ENV = {
  SUPABASE_URL: process.env.SUPABASE_URL || 'https://jdwfthdtovrehdxuomjy.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || (() => {
    throw new Error('🚨 SUPABASE_SERVICE_ROLE_KEY missing from .env - Server startup aborted');
  })(),
  PORT: process.env.PORT || 3000
};
