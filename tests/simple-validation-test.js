console.log('🧪 Validation test re-run...');
import { validateFoundation } from '../src/utils/validation.js';

const result = validateFoundation({ L: null, W: 2, H: 0.5 });
console.log('null L result:', result); // should be null

const result2 = validateFoundation({ L: undefined, W: 2, H: 0.5 });
console.log('undefined L result:', result2); // should error
