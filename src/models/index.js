// src/models/index.js
import { readdirSync } from 'fs';
import { join, dirname, basename } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import sequelize from '../config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = {};

// Load all .model.js files
const modelFiles = readdirSync(__dirname)
  .filter(file => file.endsWith('.model.js') && file !== basename(__filename));

for (const file of modelFiles) {
  try {
    const fileUrl = pathToFileURL(join(__dirname, file)).href;
    const modelModule = await import(fileUrl);

    // استخدم default مباشرة بدون أي معاملات
    const modelInstance = modelModule.default;
    db[modelInstance.name] = modelInstance;
    console.log(`✅ Loaded model: ${modelInstance.name}`);
  } catch (error) {
    console.error(`❌ Failed to load model ${file}:`, error);
  }
}

// Set associations
Object.values(db).forEach(model => {
  if (model.associate) {
    try {
      model.associate(db);
      console.log(`✅ Associations set for: ${model.name}`);
    } catch (error) {
      console.error(`❌ Association error for ${model.name}:`, error);
    }
  }
});

// Sync DISABLED for production safety - Use migrations instead
/* PROD WARNING: sequelize.sync({ alter: true }) is dangerous - disabled
if (process.env.NODE_ENV !== 'production') {
  sequelize.sync({ alter: true })
  .then(() => console.log('📊 Database synced (DEVELOPMENT ONLY)'))
  .catch(err => console.error('❌ Sync failed:', err));
}
*/

db.sequelize = sequelize;
db.Sequelize = sequelize.DataTypes;

export default db;
export const { Project, ProjectDetail, Field, Formula } = db;