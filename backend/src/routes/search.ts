import { Router, Request, Response } from "express";
import { db } from "../index";

const router = Router();

router.post("/", async (req: Request, res: Response) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: "query required" });
  const results = db.prepare("SELECT id, filename, raw_text, created_at FROM documents WHERE raw_text LIKE ? LIMIT 20").all(`%${query}%`);
  res.json({ results, query, total: results.length });
});

export default router;
