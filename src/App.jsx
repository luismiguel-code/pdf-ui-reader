import React, { useState, useEffect } from 'react';
import { Cpu, FileCheck, RefreshCw } from 'lucide-react';
import UploadZone from './components/UploadZone';
import DocPreviewer from './components/DocPreviewer';
import ChatStream from './components/ChatStream';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [health, setHealth] = useState(null);

  const fetchDocuments = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/documents/list`);
      if (res.ok) {
        const data = await res.json();
        setDocuments(data.documents || []);
      }
    } catch (e) {
      console.error("Error al cargar lista de documentos:", e);
    }
  };

  const fetchHealth = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/health`);
      if (res.ok) {
        const data = await res.json();
        setHealth(data);
      }
    } catch (e) {
      setHealth(null);
    }
  };

  useEffect(() => {
    fetchDocuments();
    fetchHealth();
  }, []);

  const handleUploadSuccess = (newDoc) => {
    fetchDocuments();
    if (newDoc?.doc_id) {
      setSelectedDocId(newDoc.doc_id);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <header className="app-header">
        <div className="brand-badge">
          <div className="brand-logo">AI</div>
          <div>
            <h1 className="brand-title">PDF UI Reader</h1>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Plataforma RAG & PDF Analyzer</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {health ? (
            <span style={{ fontSize: '0.78rem', color: '#818cf8', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Cpu size={14} /> Backend status: <strong>ONLINE ({health.llm_provider.toUpperCase()})</strong>
            </span>
          ) : (
            <span style={{ fontSize: '0.78rem', color: '#f87171' }}>Backend offline ({API_BASE_URL})</span>
          )}
        </div>
      </header>

      <main className="layout-container">
        <aside className="sidebar">
          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.85rem' }}>
              Subir Nuevo Documento
            </h3>
            <UploadZone onUploadSuccess={handleUploadSuccess} apiBaseUrl={API_BASE_URL} />
          </div>

          <div className="glass-panel" style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <FileCheck size={16} color="#818cf8" /> Documentos Indexados
              </h3>
              <button 
                onClick={fetchDocuments}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                title="Actualizar lista"
              >
                <RefreshCw size={14} />
              </button>
            </div>

            <DocPreviewer 
              documents={documents} 
              selectedDocId={selectedDocId} 
              onSelectDoc={(id) => setSelectedDocId(id === selectedDocId ? '' : id)} 
            />
          </div>
        </aside>

        <section className="main-content">
          <ChatStream selectedDocId={selectedDocId} apiBaseUrl={API_BASE_URL} />
        </section>
      </main>
    </div>
  );
}
