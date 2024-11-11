import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import fs from "fs";
import Database from "better-sqlite3";

dotenv.config();

import documentRoutes from "./routes/documents";
import searchRoutes from "./routes/search";

const app = express();
const PORT = parseInt(process.env.PORT ?? "3001");
const UPLOAD_DIR = process.env.UPLOAD_DIR ?? "./uploads";

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const db = new Database(process.env.DB_PATH ?? "./db.sqlite");
db.exec(`
  CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY,
    filename TEXT,
    mime_type TEXT,
    raw_text TEXT,
    extracted_data TEXT,
    pii_detected TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    embedding TEXT
  );
`);
export { db };

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CORS_ORIGIN ?? "*", credentials: true }));
app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ extended: true, limit: "100mb" }));
app.use(morgan("combined"));
app.use("/api/", rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));

app.use("/api/documents", documentRoutes);
app.use("/api/search", searchRoutes);

app.get("/api/health", (_req, res) => {
  const count = (db.prepare("SELECT COUNT(*) as c FROM documents").get() as any).c;
  res.json({ status: "ok", service: "DocuFlow API", version: "1.0.0", documentsProcessed: count });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`\n📄 DocuFlow API running on port ${PORT}`);
  console.log(`   NVIDIA Key: ${process.env.NVIDIA_API_KEY ? "✓ Configured" : "✗ Missing"}\n`);
});

export default app;
