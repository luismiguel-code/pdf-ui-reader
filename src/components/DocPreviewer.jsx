import React from 'react';
import { FileText, Layers, CheckCircle } from 'lucide-react';

export default function DocPreviewer({ documents, selectedDocId, onSelectDoc }) {
  if (!documents || documents.length === 0) {
    return (
      <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        No hay documentos cargados aún.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {documents.map((doc) => {
        const isSelected = doc.doc_id === selectedDocId;
        return (
          <div 
            key={doc.doc_id}
            className={`doc-item ${isSelected ? 'selected' : ''}`}
            onClick={() => onSelectDoc(doc.doc_id)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', overflow: 'hidden' }}>
              <FileText size={20} color={isSelected ? '#818cf8' : '#9ca3af'} />
              <div style={{ overflow: 'hidden' }}>
                <p style={{ 
                  fontWeight: 600, 
                  fontSize: '0.88rem', 
                  whiteSpace: 'nowrap', 
                  overflow: 'hidden', 
                  textOverflow: 'ellipsis' 
                }}>
                  {doc.filename}
                </p>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  ID: {doc.doc_id}
                </p>
              </div>
            </div>
            {isSelected && <CheckCircle size={16} color="#818cf8" />}
          </div>
        );
      })}
    </div>
  );
}
