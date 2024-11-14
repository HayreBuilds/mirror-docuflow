import { useState, useRef } from 'react'
import axios from 'axios'
import { FileText, Upload, Loader, CheckCircle } from 'lucide-react'

const DOC_TYPES = ['invoice', 'contract', 'id_document', 'receipt', 'custom']

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null)
  const [docType, setDocType] = useState('invoice')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [polling, setPolling] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const upload = async () => {
    if (!file) return
    setLoading(true); setResult(null)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('documentType', docType)
    try {
      const res = await axios.post('/api/documents/upload', fd)
      const id = res.data.docId
      setPolling(true)
      const interval = setInterval(async () => {
        const doc = await axios.get(`/api/documents/${id}`)
        if (doc.data.extracted_data && Object.keys(doc.data.extracted_data).length > 0) {
          clearInterval(interval)
          setResult(doc.data)
          setPolling(false)
          setLoading(false)
        }
      }, 2500)
      setTimeout(() => { clearInterval(interval); setPolling(false); setLoading(false) }, 60000)
    } catch (e: any) { alert(e.response?.data?.error ?? e.message); setLoading(false) }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">Upload Document</h1>
        <p className="text-gray-400">NemoRetriever + Nemotron-OCR + LLaMA-3.1-70B — extract structured data from any document</p>
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="card">
            <label className="label">Document Type</label>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {DOC_TYPES.map(t => (
                <button key={t} onClick={() => setDocType(t)}
                  className={`py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${docType === t ? 'bg-orange-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}>
                  {t}
                </button>
              ))}
            </div>
            <div
              className="border-2 border-dashed border-gray-700 hover:border-orange-500 rounded-xl p-10 text-center cursor-pointer transition-colors"
              onClick={() => inputRef.current?.click()}
              onDrop={e => { e.preventDefault(); e.dataTransfer.files[0] && setFile(e.dataTransfer.files[0]) }}
              onDragOver={e => e.preventDefault()}
            >
              {file ? (
                <div><FileText className="w-10 h-10 text-orange-400 mx-auto mb-2" /><div className="text-white font-medium">{file.name}</div><div className="text-xs text-gray-500">{(file.size / 1024).toFixed(0)} KB</div></div>
              ) : (
                <div><Upload className="w-12 h-12 text-gray-600 mx-auto mb-3" /><div className="text-gray-400">Drop document here</div><div className="text-xs text-gray-600 mt-1">PDF, PNG, JPG · Any invoice, contract, ID, receipt</div></div>
              )}
            </div>
            <input ref={inputRef} type="file" accept=".pdf,.png,.jpg,.jpeg" className="hidden" onChange={e => e.target.files?.[0] && setFile(e.target.files[0])} />
            <button className="btn-primary w-full mt-4 flex items-center justify-center gap-2" onClick={upload} disabled={loading || !file}>
              {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {loading ? (polling ? 'Extracting data...' : 'Uploading...') : 'Extract Data'}
            </button>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-5 h-5 text-orange-400" />
            <h3 className="font-semibold text-white">Extracted Data</h3>
          </div>
          {loading && <div className="flex items-center gap-3 text-gray-400 py-8"><Loader className="w-5 h-5 animate-spin text-orange-400" /><span>Extracting structured fields...</span></div>}
          {result && (
            <div className="space-y-3">
              <div className="text-xs text-gray-500">Source: {result.filename} · {result.mime_type}</div>
              <pre className="bg-gray-800 rounded-lg p-4 text-xs text-gray-300 overflow-auto max-h-80">{JSON.stringify(result.extracted_data, null, 2)}</pre>
              {result.pii_detected && Object.keys(result.pii_detected).length > 0 && (
                <div className="bg-yellow-900/20 border border-yellow-800 rounded-lg p-3 text-xs text-yellow-400">
                  ⚠ PII detected — sensitive data flagged for compliance
                </div>
              )}
            </div>
          )}
          {!loading && !result && (
            <div className="space-y-3">
              <p className="text-gray-500 text-sm">Extracted JSON will appear here</p>
              <div className="space-y-2">
                <div className="text-xs font-medium text-gray-400">Fields extracted for invoices:</div>
                {['vendor_name', 'invoice_number', 'total_amount', 'due_date', 'line_items'].map(f => (
                  <div key={f} className="font-mono text-xs text-orange-400 bg-gray-800 rounded px-2 py-1">{f}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
