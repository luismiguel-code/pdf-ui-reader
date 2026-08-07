import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, BookOpen, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function ChatStream({ selectedDocId, apiBaseUrl }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: '¡Hola! Sube un documento PDF y hazme cualquier pregunta sobre su contenido. Te responderé citando las páginas exactas de referencia.',
      sources: []
    }
  ]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    const userMessage = input.trim();
    setInput('');

    setMessages((prev) => [
      ...prev,
      { role: 'user', content: userMessage },
      { role: 'assistant', content: '', sources: [], isStreaming: true }
    ]);

    setIsStreaming(true);

    try {
      const response = await fetch(`${apiBaseUrl}/api/v1/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doc_id: selectedDocId || '',
          query: userMessage
        })
      });

      if (!response.ok) {
        throw new Error('Error al conectar con la API de IA');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = '';
      let extractedSources = [];

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.replace('data: ', '').trim();
            if (jsonStr === '[DONE]') break;

            try {
              const parsed = JSON.parse(jsonStr);
              if (parsed.type === 'sources') {
                extractedSources = parsed.sources;
              } else if (parsed.type === 'content') {
                assistantText += parsed.text;
                
                setMessages((prev) => {
                  const updated = [...prev];
                  const lastIndex = updated.length - 1;
                  updated[lastIndex] = {
                    role: 'assistant',
                    content: assistantText,
                    sources: extractedSources,
                    isStreaming: true
                  };
                  return updated;
                });
              }
            } catch (err) {
              // Ignore non-JSON payload chunks
            }
          }
        }
      }

      setMessages((prev) => {
        const updated = [...prev];
        const lastIndex = updated.length - 1;
        updated[lastIndex].isStreaming = false;
        return updated;
      });

    } catch (err) {
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: 'assistant', content: `Error: ${err.message}`, sources: [] }
      ]);
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-card)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={18} color="#818cf8" />
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Chat RAG en Tiempo Real</h3>
        </div>
        {selectedDocId ? (
          <span style={{ fontSize: '0.75rem', color: '#a7f3d0', background: 'rgba(16, 185, 129, 0.1)', padding: '0.2rem 0.5rem', borderRadius: '12px' }}>
            Filtro activo: {selectedDocId}
          </span>
        ) : (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Búsqueda en todos los documentos</span>
        )}
      </div>

      <div style={{ flex: 1, padding: '1.25rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            style={{
              display: 'flex',
              gap: '0.75rem',
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
            }}
          >
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: msg.role === 'user' ? 'var(--primary-gradient)' : 'rgba(255, 255, 255, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              {msg.role === 'user' ? <User size={16} color="white" /> : <Bot size={16} color="#818cf8" />}
            </div>

            <div style={{
              maxWidth: '80%',
              background: msg.role === 'user' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.04)',
              border: `1px solid ${msg.role === 'user' ? 'rgba(99, 102, 241, 0.4)' : 'var(--border-card)'}`,
              padding: '0.85rem 1.1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.9rem',
              lineHeight: 1.55
            }}>
              <ReactMarkdown>{msg.content || (msg.isStreaming ? 'Pensando...' : '')}</ReactMarkdown>

              {msg.sources && msg.sources.length > 0 && (
                <div style={{ marginTop: '0.65rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                    <BookOpen size={12} /> Fuentes:
                  </span>
                  {msg.sources.map((src, sIdx) => (
                    <span key={sIdx} className="citation-pill">{src}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} style={{ padding: '1rem', borderTop: '1px solid var(--border-card)', display: 'flex', gap: '0.75rem' }}>
        <input 
          type="text"
          placeholder="Escribe tu pregunta sobre el PDF..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isStreaming}
          style={{
            flex: 1,
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid var(--border-card)',
            borderRadius: 'var(--radius-md)',
            padding: '0.75rem 1rem',
            color: 'white',
            fontFamily: 'var(--font-sans)',
            outline: 'none'
          }}
        />
        <button type="submit" className="btn-primary" disabled={isStreaming || !input.trim()}>
          <Send size={16} />
          <span>Enviar</span>
        </button>
      </form>
    </div>
  );
}
