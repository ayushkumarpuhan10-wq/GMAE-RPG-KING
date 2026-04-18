import React, { useState, useEffect } from 'react';
import { Save, FileText, Trash2, Plus } from 'lucide-react';

interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
}

const NotepadView: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('cyberlife_notes');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    localStorage.setItem('cyberlife_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    if (activeNoteId) {
      const note = notes.find(n => n.id === activeNoteId);
      if (note) {
        setTitle(note.title);
        setContent(note.content);
      }
    } else {
      setTitle('');
      setContent('');
    }
  }, [activeNoteId]);

  const handleSave = () => {
    if (!title.trim() && !content.trim()) return;
    
    if (activeNoteId) {
      setNotes(notes.map(n => n.id === activeNoteId ? { ...n, title: title || 'Untitled', content, date: new Date().toISOString() } : n));
    } else {
      const newNote = {
        id: Date.now().toString(),
        title: title || 'Untitled',
        content,
        date: new Date().toISOString()
      };
      setNotes([newNote, ...notes]);
      setActiveNoteId(newNote.id);
    }
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotes(notes.filter(n => n.id !== id));
    if (activeNoteId === id) setActiveNoteId(null);
  };

  const createNew = () => {
    setActiveNoteId(null);
    setTitle('');
    setContent('');
  };

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-120px)] flex gap-6 animate-in fade-in duration-500">
      {/* Sidebar */}
      <div className="w-64 bg-black/40 border border-[var(--theme-color)]/20 rounded-3xl p-4 flex flex-col h-full">
        <div className="flex items-center justify-between mb-6 border-b border-[var(--theme-color)]/20 pb-4">
          <h2 className="font-cyber text-sm text-[var(--theme-color)] flex items-center gap-2">
            <FileText size={16} /> DATA_LOGS
          </h2>
          <button onClick={createNew} className="p-1.5 bg-[var(--theme-color)]/10 text-[var(--theme-color)] rounded-lg hover:bg-[var(--theme-color)] hover:text-black transition-all">
            <Plus size={14} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar pr-2">
          {notes.length === 0 ? (
            <div className="text-center text-[10px] font-cyber text-slate-500 mt-10">NO_LOGS_FOUND</div>
          ) : (
            notes.map(note => (
              <div 
                key={note.id}
                onClick={() => setActiveNoteId(note.id)}
                className={`p-3 rounded-xl border cursor-pointer transition-all group ${activeNoteId === note.id ? 'bg-[var(--theme-color)]/20 border-[var(--theme-color)]/50' : 'bg-black/40 border-white/5 hover:border-[var(--theme-color)]/30'}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-xs font-cyber text-white truncate pr-4">{note.title}</h3>
                  <button onClick={(e) => handleDelete(note.id, e)} className="text-slate-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={12} />
                  </button>
                </div>
                <div className="text-[9px] font-mono text-slate-500 truncate">{note.content || 'Empty log...'}</div>
                <div className="text-[8px] font-cyber text-[var(--theme-color)]/60 mt-2">{new Date(note.date).toLocaleDateString()}</div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 bg-black/40 border border-[var(--theme-color)]/20 rounded-3xl p-6 flex flex-col h-full relative overflow-hidden">
        <div className="absolute top-0 right-0 p-20 opacity-5 pointer-events-none">
          <FileText size={200} />
        </div>
        
        <div className="flex justify-between items-center mb-6 relative z-10">
          <input 
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="LOG_TITLE..."
            className="bg-transparent border-none text-xl font-cyber text-white outline-none w-2/3 placeholder:text-slate-700 focus:ring-0"
          />
          <button 
            onClick={handleSave}
            className="px-4 py-2 bg-[var(--theme-color)]/10 border border-[var(--theme-color)]/30 text-[var(--theme-color)] text-[10px] font-cyber rounded-xl hover:bg-[var(--theme-color)] hover:text-black transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(0,243,255,0.1)]"
          >
            <Save size={14} /> SAVE_LOG
          </button>
        </div>
        
        <textarea 
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Enter log data here..."
          className="flex-1 bg-transparent border-none text-sm font-mono text-blue-100/80 outline-none resize-none custom-scrollbar relative z-10 placeholder:text-slate-700 leading-relaxed"
        />
      </div>
    </div>
  );
};

export default NotepadView;
