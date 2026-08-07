import React, { useState } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle } from 'lucide-react';

export default function UploadZone({ onUploadSuccess, apiBaseUrl }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleFileUpload = async (file) => {
    if (!file || !file.name.endsWith('.pdf')) {
      setStatus({ type: 'error', message: 'Por favor sube un archivo PDF válido.' });
      return;
    }

    setUploading(true);
    setStatus(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${apiBaseUrl}/api/v1/documents/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setStatus({ type: 'success', message: `¡Documento "${file.name}" indexado!` });
        if (onUploadSuccess) onUploadSuccess(data.data);
      } else {
        throw new Error(data.detail || 'Error al procesar archivo');
      }
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div 
        className={`upload-box ${isDragging ? 'drag-active' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files?.[0]) handleFileUpload(e.dataTransfer.files[0]);
        }}
        onClick={() => document.getElementById('pdf-input').click()}
      >
        <input 
          id="pdf-input"
          type="file" 
          accept=".pdf" 
          style={{ display: 'none' }}
          onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
        />
        <UploadCloud size={36} color="#818cf8" style={{ marginBottom: '0.5rem' }} />
        <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>
          {uploading ? 'Procesando e Indexando PDF...' : 'Haz clic o arrastra un PDF aquí'}
        </p>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          Extracción automática de vectores y páginas
        </p>
      </div>

      {status && (
        <div style={{ 
          padding: '0.65rem 0.85rem', 
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.82rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: status.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          border: `1px solid ${status.type === 'success' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
          color: status.type === 'success' ? '#4ade80' : '#f87171'
        }}>
          {status.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{status.message}</span>
        </div>
      )}
    </div>
  );
}
