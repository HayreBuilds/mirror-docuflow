import { useState, useEffect } from 'react'
import axios from 'axios'
import { FileText, Trash2, Download } from 'lucide-react'

export default function DocumentsPage() {
  const [docs, setDocs] = useState<any[]>([])
  const [selected, setSelected] = useState<any>(null)

  useEffect(() => { axios.get('/api/documents').then(r => setDocs(r.data.documents ?? [])) }, [])

  const loadDoc = async (id: string) => {
    const r = await axios.get(`/api/documents/${id}`)
    setSelected(r.data)
  }

  const deleteDoc = async (id: string) => {
    await axios.delete(`/api/documents/${id}`)
    setDocs(docs.filter(d => d.id !== id))
    if (selected?.id === id) setSelected(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Documents</h1>
        <span className="badge badge-blue">{docs.length} total</span>
      </div>
      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-2 space-y-2">
          {docs.length === 0 && <div className="card text-center py-8 text-gray-500">No documents yet</div>}
          {docs.map(d => (
            <div key={d.id} className={`card cursor-pointer hover:border-orange-600 transition-colors flex items-center gap-3 ${selected?.id === d.id ? 'border-orange-600' : ''}`} onClick={() => loadDoc(d.id)}>
              <FileText className="w-5 h-5 text-orange-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-white text-sm font-medium truncate">{d.filename}</div>
                <div className="text-xs text-gray-500">{d.mime_type} · {new Date(d.created_at).toLocaleDateString()}</div>
              </div>
              <button onClick={e => { e.stopPropagation(); deleteDoc(d.id) }} className="text-gray-600 hover:text-red-400 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="col-span-3">
          {selected ? (
            <div className="card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-white">{selected.filename}</h2>
                <a href={`/api/documents/${selected.id}/export?format=json`} download className="btn-secondary text-xs flex items-center gap-1"><Download className="w-3 h-3" />Export JSON</a>
              </div>
              <div>
                <div className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Extracted Fields</div>
                <pre className="bg-gray-800 rounded-lg p-4 text-xs text-gray-300 overflow-auto max-h-64">{JSON.stringify(selected.extracted_data, null, 2)}</pre>
              </div>
              {selected.raw_text && (
                <details>
                  <summary className="text-sm text-blue-400 cursor-pointer hover:text-blue-300">Raw Text</summary>
                  <div className="mt-2 text-xs text-gray-400 max-h-48 overflow-auto whitespace-pre-wrap">{selected.raw_text}</div>
                </details>
              )}
            </div>
          ) : <div className="card flex items-center justify-center py-20 text-gray-500">Select a document</div>}
        </div>
      </div>
    </div>
  )
}
