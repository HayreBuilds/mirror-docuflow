import fetch from "node-fetch";

const BASE_URL = "https://integrate.api.nvidia.com/v1";

function getKey(): string {
  const k = process.env.NVIDIA_API_KEY;
  if (!k) throw new Error("NVIDIA_API_KEY not set");
  return k;
}

async function chat(model: string, messages: { role: string; content: string }[]): Promise<string> {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, max_tokens: 8192 }),
  });
  if (!res.ok) throw new Error(`NVIDIA API ${res.status}: ${await res.text()}`);
  const d = (await res.json()) as any;
  return d.choices?.[0]?.message?.content ?? "";
}

export async function parseDocumentWithNemoRetriever(base64Content: string, mimeType: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/nvidia/nemoretriever-parse`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: `data:${mimeType};base64,${base64Content}` }] }),
  });
  if (!res.ok) throw new Error(`NemoRetriever ${res.status}`);
  const d = (await res.json()) as any;
  return d.choices?.[0]?.message?.content ?? "";
}

export async function performOCR(base64Image: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/nvidia/nemotron-ocr-v1`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ image: base64Image }),
  });
  if (!res.ok) throw new Error(`OCR ${res.status}`);
  const d = (await res.json()) as any;
  return d.text ?? d.result ?? "";
}

export async function extractTableStructure(base64Image: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/nvidia/nemotron-table-structure-v1`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ image: base64Image }),
  });
  if (!res.ok) throw new Error(`Table structure ${res.status}`);
  const d = (await res.json()) as any;
  return JSON.stringify(d);
}

export async function mapFieldsToSchema(extractedText: string, schema: Record<string, string>): Promise<Record<string, unknown>> {
  const raw = await chat("meta/llama-3.1-70b-instruct", [
    { role: "system", content: "You are a data extraction expert. Map extracted document text to the requested JSON schema fields. Return only valid JSON with the extracted values." },
    {
      role: "user",
      content: `Extract these fields from the document text:\n${JSON.stringify(schema, null, 2)}\n\nDocument text:\n${extractedText}\n\nReturn JSON with extracted values. Use null for fields not found.`,
    },
  ]);
  try { return JSON.parse(raw); } catch { return {}; }
}

export async function detectDocumentPII(text: string): Promise<Record<string, unknown>> {
  const res = await fetch(`${BASE_URL}/nvidia/gliner-pii`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ input: text }),
  });
  if (!res.ok) return { detected: [], text };
  return (await res.json()) as Record<string, unknown>;
}

export async function embedDocumentText(texts: string[]): Promise<number[][]> {
  const res = await fetch(`${BASE_URL}/embeddings`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "nvidia/nv-embedqa-e5-v5", input: texts, input_type: "passage" }),
  });
  if (!res.ok) throw new Error(`Embedding ${res.status}`);
  const d = (await res.json()) as any;
  return d.data.map((x: any) => x.embedding);
}
