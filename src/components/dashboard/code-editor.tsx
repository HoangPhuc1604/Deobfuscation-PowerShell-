"use client"

import React from 'react';
import { cn } from "@/lib/utils";

interface CodeEditorProps {
  value: string;
  onChange?: (val: string) => void;
  readOnly?: boolean;
  label: string;
  placeholder?: string;
  highlightPatterns?: { pattern: string; severity?: string }[];
}

export function CodeEditor({ 
  value, 
  onChange, 
  readOnly = false, 
  label, 
  placeholder,
  highlightPatterns = []
}: CodeEditorProps) {
  
  // Simple "highlighting" by wrapping matches in spans if readOnly
  // For a real app, use PrismJS or Monaco. Here we prioritize the "Cyber" look.
  const renderContent = () => {
    if (!readOnly || highlightPatterns.length === 0) {
      return value;
    }

    let highlighted = value;
    // Note: This is a basic replacement and might overlap. 
    // In a production app, use a proper AST or highlighting library.
    highlightPatterns.forEach((p, idx) => {
      const severityClass = p.severity === 'High' ? 'bg-destructive/20 border-destructive/50' : 
                          p.severity === 'Medium' ? 'bg-orange-500/20 border-orange-500/50' : 
                          'bg-accent/20 border-accent/50';
      
      const escapedPattern = p.pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escapedPattern})`, 'gi');
      highlighted = highlighted.replace(regex, `<span class="px-1 rounded border animate-pulse-highlight ${severityClass}" title="${p.pattern}">$1</span>`);
    });

    return <div dangerouslySetInnerHTML={{ __html: highlighted }} />;
  };

  return (
    <div className="flex flex-col h-full border border-border rounded-lg bg-card overflow-hidden shadow-lg transition-all hover:border-primary/30">
      <div className="flex items-center justify-between px-4 py-2 bg-muted/30 border-b border-border">
        <span className="text-xs font-headline font-bold uppercase tracking-widest text-muted-foreground">{label}</span>
        <div className="flex space-x-1">
          <div className="w-2 h-2 rounded-full bg-destructive/50" />
          <div className="w-2 h-2 rounded-full bg-orange-500/50" />
          <div className="w-2 h-2 rounded-full bg-accent/50" />
        </div>
      </div>
      <div className="relative flex-1 font-code text-sm overflow-auto code-scrollbar">
        {readOnly ? (
          <pre className="p-4 min-h-full whitespace-pre-wrap break-all leading-relaxed text-foreground/90">
            {renderContent()}
          </pre>
        ) : (
          <textarea
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder={placeholder}
            className="w-full h-full p-4 bg-transparent outline-none resize-none placeholder:text-muted-foreground/50 border-none focus:ring-1 focus:ring-primary/20"
          />
        )}
      </div>
    </div>
  );
}
