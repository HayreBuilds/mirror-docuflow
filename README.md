[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT) [![NVIDIA NIM](https://img.shields.io/badge/NVIDIA-NIM-76B900?logo=nvidia&logoColor=white)](https://build.nvidia.com) [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/HayreBuilds/docuflow/pulls)

# DocuFlow — Intelligent Document Data Extraction

> Upload any document. Get perfectly structured JSON out. No manual data entry ever again.

DocuFlow handles invoices, contracts, receipts, bank statements, IDs, and forms — extracting structured data via NVIDIA's document intelligence suite and exposing it as a clean API.

## Features

- **Universal Document Parsing** — PDFs, images, scans, photos
- **Table Extraction** — PaddleOCR + NemoRetriever for complex tables
- **OCR** — Nemotron-OCR for scanned/photographed documents
- **Layout Understanding** — Page elements, headers, footers, signatures
- **Schema Mapping** — LLaMA-70B maps extracted fields to your JSON schema
- **PII Detection** — GLiNER flags SSNs, passport numbers, bank accounts
- **Confidence Scoring** — ReRank scores each extracted field
- **Searchable Archive** — All documents indexed for semantic retrieval

## Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS + Vite
- **Backend**: Node.js + Express + TypeScript + Multer
- **Database**: SQLite for document storage
- **AI**: 8 NVIDIA NIM endpoints

## Quick Start

```bash
git clone https://github.com/HayreBuilds/docuflow.git
cd docuflow
cp .env.example .env

cd backend && npm install
cd ../frontend && npm install

cd backend && npm run dev
cd ../frontend && npm run dev
```

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/documents/upload` | Upload a document |
| POST | `/api/documents/extract` | Extract data with custom schema |
| GET | `/api/documents` | List processed documents |
| GET | `/api/documents/:id` | Get extraction results |
| POST | `/api/search` | Semantic document search |
| DELETE | `/api/documents/:id` | Delete document |

## NVIDIA Endpoints Used

- `nemoretriever-parse` — PDF structure extraction
- `nvidia/nemotron-ocr-v1` — Image/scan OCR
- `nemotron-table-structure-v1` — Table detection and extraction
- `nemotron-page-elements-v3` — Page layout analysis
- `llama-3.1-70b-instruct` — Schema field mapping
- `gliner-pii` — Sensitive data flagging
- `nv-embedqa-e5-v5` — Document semantic indexing
- `rerank-qa-mistral-4b` — Field confidence scoring

## License

MIT
