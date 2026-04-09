import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

 const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
   host: process.env.DB_HOST,
   dialect: process.env.DB_DIALECT,
   port: process.env.DB_PORT,
   dialectOptions: {
     ssl: { 
       require: true, 
       rejectUnauthorized: false 
     }
   },
   logging: process.env.NODE_ENV === 'production' ? false : console.log,
   pool: {
     max: 5,
     min: 0,
     acquire: 30000,
     idle: 10000
   }
});

export default sequelize;
export { Sequelize } from 'sequelize';

// Test connection function
export const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Supabase PostgreSQL connected successfully!');
    return true;
  } catch (error) {
    console.error('❌ Supabase connection failed:', error.message);
    console.log('💡 Check .env DB_PASSWORD - replace placeholder with real password from Supabase dashboard');
    return false;
  }
};

