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
  ChevronRight, 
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
      toast({ title: "No Script Detected", description: "Please paste or upload a PowerShell script first." });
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

      toast({ title: "Analysis Complete", description: "Script successfully processed and analyzed." });
    } catch (error) {
      console.error(error);
      toast({ 
        variant: "destructive", 
        title: "Processing Failed", 
        description: "An error occurred during AI analysis. Please try again." 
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
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">PowerShell Defense Intelligence</p>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-6">
            <nav className="flex space-x-4">
              <Button variant="ghost" size="sm" className="text-xs font-headline hover:text-primary">DASHBOARD</Button>
              <Button variant="ghost" size="sm" className="text-xs font-headline hover:text-primary">HISTORY</Button>
              <Button variant="ghost" size="sm" className="text-xs font-headline hover:text-primary">SETTINGS</Button>
            </nav>
            <div className="h-6 w-px bg-border" />
            <Button size="sm" className="bg-primary text-primary-foreground font-headline hover:opacity-90">
              UPGRADE PRO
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
                Upload Script
              </Button>
            </label>
            <Button variant="ghost" onClick={handleClear} className="gap-2 text-muted-foreground hover:text-destructive">
              <Trash2 className="w-4 h-4" />
              Clear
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
                  ANALYZING...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 mr-2 fill-current" />
                  DEOBFUSCATE & ANALYZE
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
              Export
            </Button>
          </div>
        </div>

        {/* Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-[500px]">
          <CodeEditor
            label="Original Obfuscated Script"
            placeholder="Paste your malicious PowerShell script here..."
            value={originalScript}
            onChange={setOriginalScript}
          />
          <div className="relative group">
            <CodeEditor
              label="Deobfuscated Source Code"
              value={deobfuscatedScript}
              readOnly
              highlightPatterns={patterns}
            />
            {!deobfuscatedScript && !isProcessing && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/40 backdrop-blur-[2px] rounded-lg">
                <div className="text-center p-6 max-w-xs">
                  <Terminal className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-30" />
                  <p className="text-muted-foreground text-sm">
                    Processed results will appear here after analysis.
                  </p>
                </div>
              </div>
            )}
            {isProcessing && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-md rounded-lg z-10">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 mx-auto mb-4 text-primary animate-spin" />
                  <p className="font-headline text-lg font-bold animate-pulse">UNVEILING CODE...</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mt-2">Applying deobfuscation algorithms</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* AI Analysis Panel */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-headline font-bold">AI Intelligence Insights</h2>
          </div>
          <AnalysisResults patterns={patterns} threat={threat} isLoading={isProcessing} />
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 py-8 bg-muted/10">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-muted-foreground text-xs font-medium">
            © 2024 SCRIPTUNVEIL SECURE ANALYTICS. ALL RIGHTS RESERVED.
          </div>
          <div className="flex items-center space-x-6 text-xs font-bold font-headline uppercase tracking-widest text-muted-foreground">
            <a href="#" className="hover:text-primary transition-colors">Documentation</a>
            <a href="#" className="hover:text-primary transition-colors">API Access</a>
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
