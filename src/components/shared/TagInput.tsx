import { useState, KeyboardEvent } from 'react';
import { X } from 'lucide-react';

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}

export default function TagInput({ tags, onChange, placeholder = 'Add tag...' }: TagInputProps) {
  const [input, setInput] = useState('');

  function addTag() {
    const val = input.trim().toLowerCase();
    if (val && !tags.includes(val)) {
      onChange([...tags, val]);
    }
    setInput('');
  }

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag();
    } else if (e.key === 'Backspace' && !input && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  }

  function remove(tag: string) {
    onChange(tags.filter(t => t !== tag));
  }

  return (
    <div className="flex flex-wrap gap-1.5 min-h-[38px] bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 focus-within:ring-2 focus-within:ring-sky-500 focus-within:border-transparent cursor-text">
      {tags.map(tag => (
        <span key={tag} className="inline-flex items-center gap-1 bg-slate-700 text-slate-300 rounded px-2 py-0.5 text-xs">
          {tag}
          <button onClick={() => remove(tag)} className="text-slate-500 hover:text-slate-200 transition-colors">
            <X className="w-3 h-3" />
          </button>
        </span>
      ))}
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={handleKey}
        onBlur={addTag}
        className="flex-1 min-w-[80px] bg-transparent text-white text-sm placeholder-slate-500 outline-none"
        placeholder={tags.length === 0 ? placeholder : ''}
      />
    </div>
  );
}
