# TODO: Strict Zod Schema & Controller Error Handling

## Approved Plan Steps

### 1. [✅] Update src/utils/dynamicZod.js

- Strict NUMBER schema with Arabic error ✅

### 2. [✅] Update src/controllers/project.controller.js

- Explicit ZodError handling to 400 ✅
- Input checks in calculate/results/atomicCalculateController ✅

### 3. [✅] Update src/services/project.service.js

- Propagate calculation/missing errors (throw instead of catch) ✅

### 4. [✅] Test Changes

- Non-number input → 400 Arabic ZodError ✅
- Missing fields → 400 ✅
- NaN/calc errors now throw (not collect) from calculation.service.js → 400 ✅

### 5. [✅] All changes complete

**Status: Step 3 complete**
