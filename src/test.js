import dotenv from 'dotenv';

dotenv.config();

console.log(process.env.DB_PASSWORD);import http from "http";

const BASE = "localhost";
const PORT = 3000;

// ⚠️ ضع القيم من seed
const USER_ID = "PUT_USER_ID";
const CATEGORY_ID = "PUT_SEMELLE_ID";

// helper
function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: BASE,
      port: PORT,
      path,
      method,
      headers: {
        "Content-Type": "application/json"
      }
    };

    const req = http.request(options, res => {
      let data = "";

      res.on("data", chunk => data += chunk);

      res.on("end", () => {
        resolve(JSON.parse(data));
      });
    });

    req.on("error", reject);

    if (body) req.write(JSON.stringify(body));

    req.end();
  });
}

async function runTest() {
  try {
    console.log("🚀 START TEST");

    // 1. CREATE PROJECT
    const project = await request("POST", "/api/projects", {
      user_id: USER_ID,
      name: "Test Project"
    });

    const projectId = project.data.project_id;
    console.log("Project created:", projectId);

    // 2. SAVE DETAILS (Foundation Semelle)
    await request("POST", `/api/projects/${projectId}/details`, {
      category_id: CATEGORY_ID,
      values: {
        type: "semelle",
        L: 2,
        W: 2,
        H: 0.5,
        concrete_type: "C25"
      }
    });

    console.log("Details saved");

    // 3. CALCULATE
    const calc = await request("POST", `/api/projects/${projectId}/calculate`);

    console.log("Calculation result:", calc.data);

    // 4. GET RESULTS
    const results = await request("GET", `/api/projects/${projectId}/results`);

    console.log("Saved results:", results.data);

    console.log("✅ TEST SUCCESS");

  } catch (err) {
    console.error("❌ TEST ERROR:", err);
  }
}

runTest();