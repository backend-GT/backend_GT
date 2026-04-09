import express from "express";
import cors from "cors";
import helmet from "helmet";
import { ENV } from "./config/env.js";
import { traceIdMiddleware } from "./middlewares/traceId.js";
import projectRoutes from "./routes/project.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import coefficientRoutes from "./routes/coefficient.routes.js";

const app = express();

// Security & common middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// TraceId middleware
app.use(traceIdMiddleware);

// Routes
app.use("/api/projects", projectRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/coefficients", coefficientRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ success: true, message: "OK", traceId: res.locals.traceId });
});

const PORT = ENV.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

