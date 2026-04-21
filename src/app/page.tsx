"use client"

import React, { useState, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { PowerShellDeobfuscator } from "@/lib/deobfuscator";
import { CodeEditor } from "@/components/dashboard/code-editor";
import { AnalysisResults } from "@/components/dashboard/analysis-results";
import { identifySuspiciousPatterns } from "@/ai/flows/identify-suspicious-patterns";
import { assessThreatLikelihood } from "@/ai/flows/assess-threat-likelihood";
import { 
  Terminal, 
  Trash2, 
  FileUp, 
  Download, 
  Play, 
  ShieldCheck,
  Zap,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { IdentifySuspiciousPatternsOutput } from "@/ai/flows/identify-suspicious-patterns";
import type { AssessThreatLikelihoodOutput } from "@/ai/flows/assess-threat-likelihood";

export default function ScriptUnveilDashboard() {
  const [originalScript, setOriginalScript] = useState('');
  const [deobfuscatedScript, setDeobfuscatedScript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [patterns, setPatterns] = useState<IdentifySuspiciousPatternsOutput>([]);
  const [threat, setThreat] = useState<AssessThreatLikelihoodOutput | null>(null);
  const { toast } = useToast();

  const handleDeobfuscate = async () => {
    if (!originalScript.trim()) {
      toast({ title: "Không tìm thấy mã nguồn", description: "Vui lòng dán hoặc tải lên tệp PowerShell trước." });
      return;
    }

    setIsProcessing(true);
    try {
      // 1. Local deobfuscation
      const cleanScript = PowerShellDeobfuscator.deobfuscate(originalScript);
      setDeobfuscatedScript(cleanScript);

      // 2. GenAI Analysis
      const identifiedPatterns = await identifySuspiciousPatterns({ deobfuscatedScript: cleanScript });
      setPatterns(identifiedPatterns);

      const threatAssessment = await assessThreatLikelihood({
        deobfuscatedScript: cleanScript,
        identifiedPatterns: identifiedPatterns.map(p => p.pattern)
      });
      setThreat(threatAssessment);

      toast({ title: "Phân tích hoàn tất", description: "Mã nguồn đã được xử lý và phân tích thành công." });
    } catch (error) {
      console.error(error);
      toast({ 
        variant: "destructive", 
        title: "Xử lý thất bại", 
        description: "Đã xảy ra lỗi trong quá trình phân tích AI. Vui lòng thử lại." 
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setOriginalScript(event.target?.result as string || '');
    };
    reader.readAsText(file);
  };

  const handleExport = () => {
    if (!deobfuscatedScript) return;
    const blob = new Blob([deobfuscatedScript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deobfuscated_${new Date().getTime()}.ps1`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setOriginalScript('');
    setDeobfuscatedScript('');
    setPatterns([]);
    setThreat(null);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-[0_0_15px_rgba(197,153,255,0.4)] transition-transform group-hover:scale-105">
              <ShieldCheck className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-headline tracking-tighter text-foreground">
                Script<span className="text-primary">Unveil</span>
              </h1>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Phòng thủ PowerShell Thông minh</p>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-6">
            <nav className="flex space-x-4">
              <Button variant="ghost" size="sm" className="text-xs font-headline hover:text-primary">BẢNG ĐIỀU KHIỂN</Button>
              <Button variant="ghost" size="sm" className="text-xs font-headline hover:text-primary">LỊCH SỬ</Button>
              <Button variant="ghost" size="sm" className="text-xs font-headline hover:text-primary">CÀI ĐẶT</Button>
            </nav>
            <div className="h-6 w-px bg-border" />
            <Button size="sm" className="bg-primary text-primary-foreground font-headline hover:opacity-90">
              NÂNG CẤP PRO
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 py-8 space-y-8">
        {/* Control Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-muted/20 p-4 rounded-2xl border border-primary/10">
          <div className="flex items-center space-x-3">
            <label className="cursor-pointer">
              <input type="file" className="hidden" accept=".ps1,.txt" onChange={handleFileUpload} />
              <Button variant="outline" className="gap-2 border-primary/20 hover:border-primary">
                <FileUp className="w-4 h-4" />
                Tải lên mã nguồn
              </Button>
            </label>
            <Button variant="ghost" onClick={handleClear} className="gap-2 text-muted-foreground hover:text-destructive">
              <Trash2 className="w-4 h-4" />
              Xóa
            </Button>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button 
              size="lg" 
              onClick={handleDeobfuscate} 
              disabled={isProcessing}
              className="bg-accent text-accent-foreground hover:brightness-110 font-bold px-8 shadow-[0_0_20px_rgba(117,227,255,0.3)] transition-all active:scale-95"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  ĐANG PHÂN TÍCH...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 mr-2 fill-current" />
                  GIẢI MÃ & PHÂN TÍCH
                </>
              )}
            </Button>
            <Button 
              variant="outline" 
              disabled={!deobfuscatedScript || isProcessing} 
              onClick={handleExport}
              className="border-primary/20 hover:bg-primary/10"
            >
              <Download className="w-4 h-4 mr-2" />
              Xuất tệp
            </Button>
          </div>
        </div>

        {/* Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-[500px]">
          <CodeEditor
            label="Mã nguồn gốc (đã làm rối)"
            placeholder="Dán mã nguồn PowerShell nghi ngờ vào đây..."
            value={originalScript}
            onChange={setOriginalScript}
          />
          <div className="relative group">
            <CodeEditor
              label="Mã nguồn sau khi giải mã"
              value={deobfuscatedScript}
              readOnly
              highlightPatterns={patterns}
            />
            {!deobfuscatedScript && !isProcessing && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/40 backdrop-blur-[2px] rounded-lg">
                <div className="text-center p-6 max-w-xs">
                  <Terminal className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-30" />
                  <p className="text-muted-foreground text-sm">
                    Kết quả xử lý sẽ xuất hiện tại đây sau khi phân tích.
                  </p>
                </div>
              </div>
            )}
            {isProcessing && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-md rounded-lg z-10">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 mx-auto mb-4 text-primary animate-spin" />
                  <p className="font-headline text-lg font-bold animate-pulse">ĐANG GIẢI MÃ...</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mt-2">Áp dụng các thuật toán giải mã</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* AI Analysis Panel */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-headline font-bold">Thông tin chi tiết từ AI</h2>
          </div>
          <AnalysisResults patterns={patterns} threat={threat} isLoading={isProcessing} />
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 py-8 bg-muted/10">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-muted-foreground text-xs font-medium">
            © 2024 SCRIPTUNVEIL SECURE ANALYTICS. BẢO LƯU MỌI QUYỀN.
          </div>
          <div className="flex items-center space-x-6 text-xs font-bold font-headline uppercase tracking-widest text-muted-foreground">
            <a href="#" className="hover:text-primary transition-colors">Tài liệu</a>
            <a href="#" className="hover:text-primary transition-colors">Truy cập API</a>
            <a href="#" className="hover:text-primary transition-colors">Chính sách bảo mật</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
