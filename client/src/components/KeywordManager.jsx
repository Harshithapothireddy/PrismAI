import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';

export function KeywordManager({ keywords, setKeywords }) {
  const [inputValue, setInputValue] = useState("");

  const handleAddKeyword = (e) => {
    e.preventDefault();
    const cleanWord = inputValue.trim().toLowerCase();
    if (cleanWord && !keywords.includes(cleanWord)) {
      setKeywords([...keywords, cleanWord]);
      setInputValue("");
    }
  };

  const handleRemoveKeyword = (target) => {
    setKeywords(keywords.filter(k => k !== target));
  };

  return (
    <div className="glass-panel">
      <h2 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
        Target Keywords
      </h2>
      <form onSubmit={handleAddKeyword} style={{ display: 'flex', gap: '10px' }}>
        <input 
          type="text" 
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Type a trigger word..." 
          style={{ flex: 1 }}
        />
        <button type="submit" className="btn-primary" aria-label="Add keyword">
          <Plus size={20} />
        </button>
      </form>

      <div className="keyword-list">
        {keywords.length === 0 ? (
          <p className="text-secondary" style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>No keywords added yet.</p>
        ) : (
          keywords.map(kw => (
            <div key={kw} className="keyword-pill">
              <span>{kw}</span>
              <button onClick={() => handleRemoveKeyword(kw)}>
                <X size={16} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
