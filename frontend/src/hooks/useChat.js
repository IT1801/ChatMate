import { useState, useCallback, useRef } from 'react';

export function useChat() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeConversationId, setActiveConversationId] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

  const sendMessage = useCallback(async (text, file = null) => {
    if (!text.trim() && !file) return;

    let pdf_data = null;
    if (file) {
      try {
        pdf_data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            // result is something like "data:application/pdf;base64,JVBERi0x..."
            // we strip off the data URL prefix
            const b64 = reader.result.split(',')[1];
            resolve(b64);
          };
          reader.onerror = error => reject(error);
          reader.readAsDataURL(file);
        });
      } catch (err) {
        setError("Failed to read the PDF file.");
        return;
      }
    }

    const userMessage = { id: Date.now().toString(), role: 'user', content: text || "Attached PDF document." };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text || "Attached PDF document.",
          conversation_id: activeConversationId,
          stream: true,
          pdf_data: pdf_data
        })
      });

      if (!response.ok) throw new Error('Network response was not ok');

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');

      let assistantMessage = { id: (Date.now() + 1).toString(), role: 'assistant', content: '', tools: [] };
      setMessages(prev => [...prev, assistantMessage]);

      const sanitizeContent = (t) => {
        if (!t) return '';
        // Remove appended model metadata/signature blobs that sometimes arrive
        // Example: {"signature":"..."} or JSON extras appended to the text
        const sigIdx = t.indexOf('{"signature":');
        if (sigIdx !== -1) {
          return t.slice(0, sigIdx).trim();
        }
        // Also strip occurrences of a trailing JSON object that looks like {"type":"text","text":""...}
        const trailingJsonIdx = t.lastIndexOf('\n{\"type\":\"text\"');
        if (trailingJsonIdx !== -1) {
          return t.slice(0, trailingJsonIdx).trim();
        }
        return t;
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const data = JSON.parse(line);
            if (data.type === 'meta' && !activeConversationId) {
              setActiveConversationId(data.conversation_id);
            } else if (data.type === 'content') {
              // Backend may send `content` as a string or as an array of content parts
              let newContent = '';
              if (Array.isArray(data.content)) {
                // Extract text fields from parts (e.g., {type:'text', text: '...'}), fall back to JSON if needed
                newContent = data.content.map(part => {
                  if (typeof part === 'string') return part;
                  if (part == null) return '';
                  if (typeof part.text === 'string') return part.text;
                  if (typeof part.content === 'string') return part.content;
                  try { return JSON.stringify(part); } catch { return '' }
                }).join('');
              } else if (typeof data.content === 'object') {
                // single object with text
                if (typeof data.content.text === 'string') {
                  newContent = data.content.text;
                } else if (typeof data.content.content === 'string') {
                  newContent = data.content.content;
                } else {
                  newContent = JSON.stringify(data.content);
                }
              } else {
                newContent = String(data.content || '');
              }

              assistantMessage.content += newContent;
              // sanitize accumulated content to remove any appended metadata blobs
              assistantMessage.content = sanitizeContent(assistantMessage.content);
              setMessages(prev => {
                const newMsgs = [...prev];
                newMsgs[newMsgs.length - 1] = { ...assistantMessage };
                return newMsgs;
              });
            } else if (data.type === 'tool_call' || data.type === 'tool_call_stream') {
              // Basic tool call visual representation
              const toolName = data.name;
              if (!assistantMessage.tools.includes(toolName)) {
                assistantMessage.tools.push(toolName);
                setMessages(prev => {
                  const newMsgs = [...prev];
                  newMsgs[newMsgs.length - 1] = { ...assistantMessage };
                  return newMsgs;
                });
              }
            } else if (data.type === 'error') {
              setError(data.content);
            }
          } catch (e) {
            console.error('Error parsing stream line', e);
          }
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [activeConversationId, API_URL]);

  const loadConversation = useCallback((id, existingMessages) => {
    setActiveConversationId(id);
    setMessages(existingMessages || []);
  }, []);

  const newConversation = useCallback(() => {
    setActiveConversationId(null);
    setMessages([]);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    loadConversation,
    newConversation,
    activeConversationId
  };
}
