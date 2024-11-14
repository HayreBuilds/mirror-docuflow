import { useState } from 'react'
import axios from 'axios'
import { Search, Loader, FileText } from 'lucide-react'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const search = async () => {
    if (!query.trim()) return
    setLoading(true)
    try { const r = await axios.post('/api/search', { query }); setResults(r.data.results ?? []) }
    catch (e: any) { alert(e.response?.data?.error ?? e.message) }
    setLoading(false)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-white">Search Documents</h1>
      <div className="card flex gap-3">
        <input className="input flex-1" placeholder="invoice number, vendor name, contract clause..." value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && search()} />
        <button className="btn-primary px-6 flex items-center gap-2" onClick={search} disabled={loading || !query.trim()}>
          {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />} Search
        </button>
      </div>
      <div className="space-y-3">
        {results.map(r => (
          <div key={r.id} className="card">
            <div className="flex items-center gap-2 mb-2"><FileText className="w-4 h-4 text-orange-400" /><span className="font-medium text-white">{r.filename}</span><span className="text-xs text-gray-500 ml-auto">{new Date(r.created_at).toLocaleDateString()}</span></div>
            <div className="text-sm text-gray-400 line-clamp-3">{r.raw_text}</div>
          </div>
        ))}
        {!loading && results.length === 0 && query && <div className="card text-center py-8 text-gray-500">No documents found for "{query}"</div>}
      </div>
    </div>
  )
}
