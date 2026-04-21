"use client"

import React from 'react';
import { cn } from "@/lib/utils";
import { Terminal, Copy, Scissors } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    toast({ title: "Đã sao chép", description: "Mã nguồn đã được lưu vào bộ nhớ tạm." });
  };
  
  // Highlighting đơn giản bằng cách wrap patterns trong span (chỉ dùng cho readOnly)
  const renderContent = () => {
    if (!readOnly || highlightPatterns.length === 0 || !value) {
      return value;
    }

    let highlighted = value;
    // Sắp xếp patterns dài nhất trước để tránh conflict
    const sortedPatterns = [...highlightPatterns].sort((a, b) => b.pattern.length - a.pattern.length);

    sortedPatterns.forEach((p) => {
      const severityClass = p.severity === 'High' ? 'bg-destructive/30 border-destructive/60' : 
                          p.severity === 'Medium' ? 'bg-orange-500/30 border-orange-500/60' : 
                          'bg-accent/30 border-accent/60';
      
      const escapedPattern = p.pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escapedPattern})`, 'gi');
      // Chúng ta chỉ highlight các text thuần, tránh inject script độc hại
      highlighted = highlighted.replace(regex, `<mark class="px-0.5 rounded border animate-pulse-highlight ${severityClass} text-foreground font-bold cursor-help" title="${p.pattern}">$1</mark>`);
    });

    return <div dangerouslySetInnerHTML={{ __html: highlighted }} className="whitespace-pre-wrap break-all" />;
  };

  return (
    <div className="flex flex-col h-full border border-border/50 rounded-2xl bg-card/30 backdrop-blur-sm overflow-hidden shadow-2xl transition-all hover:border-primary/40 group">
      <div className="flex items-center justify-between px-5 py-3 bg-muted/40 border-b border-border/50">
        <div className="flex items-center gap-3">
          <Terminal className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/80">{label}</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={handleCopy} 
            disabled={!value}
            className="text-muted-foreground hover:text-primary transition-colors disabled:opacity-30"
            title="Sao chép toàn bộ"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <div className="flex space-x-1.5 ml-2">
            <div className="w-2.5 h-2.5 rounded-full bg-destructive/40 border border-destructive/20" />
            <div className="w-2.5 h-2.5 rounded-full bg-orange-500/40 border border-orange-500/20" />
            <div className="w-2.5 h-2.5 rounded-full bg-accent/40 border border-accent/20" />
          </div>
        </div>
      </div>
      
      <div className="relative flex-1 font-code text-[13px] overflow-auto code-scrollbar bg-black/20">
        {readOnly ? (
          <pre className="p-6 min-h-full leading-relaxed text-foreground/80 selection:bg-primary/30">
            {renderContent()}
          </pre>
        ) : (
          <div className="relative h-full flex">
            {/* Giả lập Line Numbers */}
            <div className="w-10 bg-muted/20 border-r border-border/30 flex flex-col items-center pt-6 text-[10px] text-muted-foreground/30 font-mono select-none">
              {Array.from({length: Math.max(value.split('\n').length, 20)}).map((_, i) => (
                <div key={i} className="h-[1.5rem]">{i + 1}</div>
              ))}
            </div>
            <textarea
              value={value}
              onChange={(e) => onChange?.(e.target.value)}
              placeholder={placeholder}
              className="flex-1 p-6 bg-transparent outline-none resize-none placeholder:text-muted-foreground/20 border-none focus:ring-0 text-foreground selection:bg-primary/30 leading-relaxed h-full"
              spellCheck={false}
            />
          </div>
        )}
      </div>
    </div>
  );
}
