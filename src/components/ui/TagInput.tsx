'use client';

import { useState, KeyboardEvent } from 'react';

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  maxTags?: number;
  placeholder?: string;
}

export default function TagInput({ tags, onChange, maxTags = 5, placeholder = 'Add a tag...' }: TagInputProps) {
  const [input, setInput] = useState('');

  const addTag = (value: string) => {
    const tag = value.toLowerCase().trim().replace(/[^a-z0-9_]/g, '');
    if (tag && !tags.includes(tag) && tags.length < maxTags) {
      onChange([...tags, tag]);
    }
    setInput('');
  };

  const removeTag = (tagToRemove: string) => {
    onChange(tags.filter((t) => t !== tagToRemove));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
    }
    if (e.key === 'Backspace' && !input && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2 py-1 bg-gold/10 border border-gold/30 text-gold font-mono text-xs"
          >
            #{tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="text-gold/60 hover:text-gold transition-colors"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </span>
        ))}
      </div>

      {tags.length < maxTags && (
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => input && addTag(input)}
          placeholder={tags.length === 0 ? placeholder : `${maxTags - tags.length} tags remaining`}
          maxLength={30}
          className="
            w-full px-4 py-3
            bg-noir-200 border border-noir-400
            text-silver placeholder-silver/40
            font-mono text-sm
            transition-all duration-200
            focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/30
          "
        />
      )}

      <p className="mt-1 text-xs text-silver/30 font-mono">
        Press Enter or comma to add. Letters, numbers, underscores only.
      </p>
    </div>
  );
}
