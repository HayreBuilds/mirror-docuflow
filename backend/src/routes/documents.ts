import { Router, Request, Response } from "express";
import multer from "multer";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { parseDocumentWithNemoRetriever, performOCR, mapFieldsToSchema, detectDocumentPII, embedDocumentText } from "../services/nvidia";
import { db } from "../index";

const router = Router();
const upload = multer({ dest: "./uploads", limits: { fileSize: 50 * 1024 * 1024 } });

const DEFAULT_SCHEMAS: Record<string, Record<string, string>> = {
  invoice: { vendor_name: "company issuing invoice", invoice_number: "invoice identifier", total_amount: "total amount due", due_date: "payment due date", line_items: "list of items" },
  contract: { parties: "involved parties", effective_date: "contract start date", termination_date: "contract end date", key_obligations: "main obligations" },
  id_document: { full_name: "person name", document_number: "ID/passport number", date_of_birth: "birth date", expiry_date: "document expiry" },
  receipt: { merchant: "store/restaurant name", date: "transaction date", total: "total amount", items: "purchased items" },
};

// POST /api/documents/upload
router.post("/upload", upload.single("file"), async (req: Request, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ error: "File required" });

    const docId = uuidv4();
    const schema = req.body.schema ? JSON.parse(req.body.schema) : DEFAULT_SCHEMAS[req.body.documentType ?? "invoice"];

    res.status(202).json({ docId, status: "processing" });

    (async () => {
      try {
        const buffer = fs.readFileSync(req.file!.path);
        const base64 = buffer.toString("base64");
        const mimeType = req.file!.mimetype;

        // Parse document
        let rawText = "";
        if (mimeType === "application/pdf") {
          rawText = await parseDocumentWithNemoRetriever(base64, mimeType).catch(() => "PDF parsing failed");
        } else {
          rawText = await performOCR(base64).catch(() => "OCR failed");
        }

        // Extract structured fields
        const extractedData = await mapFieldsToSchema(rawText, schema);

        // PII detection
        const piiResult = await detectDocumentPII(rawText).catch(() => ({}));

        // Embed
        const embeddings = await embedDocumentText([rawText]).catch(() => [[]]);

        db.prepare(`INSERT INTO documents (id, filename, mime_type, raw_text, extracted_data, pii_detected, embedding) VALUES (?, ?, ?, ?, ?, ?, ?)`)
          .run(docId, req.file!.originalname, mimeType, rawText, JSON.stringify(extractedData), JSON.stringify(piiResult), JSON.stringify(embeddings[0] ?? []));

        fs.existsSync(req.file!.path) && fs.unlinkSync(req.file!.path);
      } catch (e) { console.error("Document processing error:", e); }
    })();
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/documents/extract - Extract with custom schema
router.post("/extract", async (req: Request, res: Response) => {
  try {
    const { text, schema } = req.body;
    if (!text || !schema) return res.status(400).json({ error: "text and schema required" });

    const extracted = await mapFieldsToSchema(text, schema);
    res.json({ success: true, extracted, model: "llama-3.1-70b-instruct" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/documents
router.get("/", (_req: Request, res: Response) => {
  const docs = db.prepare("SELECT id, filename, mime_type, created_at FROM documents ORDER BY created_at DESC").all();
  res.json({ documents: docs, total: docs.length });
});

// GET /api/documents/:id
router.get("/:id", (req: Request, res: Response) => {
  const doc = db.prepare("SELECT * FROM documents WHERE id = ?").get(req.params.id) as any;
  if (!doc) return res.status(404).json({ error: "Document not found" });
  res.json({ ...doc, extracted_data: JSON.parse(doc.extracted_data ?? "{}"), pii_detected: JSON.parse(doc.pii_detected ?? "{}") });
});

// DELETE /api/documents/:id
router.delete("/:id", (req: Request, res: Response) => {
  db.prepare("DELETE FROM documents WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

export default router;
