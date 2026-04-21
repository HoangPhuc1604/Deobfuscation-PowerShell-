"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, AlertTriangle, ShieldCheck, Shield, Zap, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import type { IdentifySuspiciousPatternsOutput } from "@/ai/flows/identify-suspicious-patterns";
import type { AssessThreatLikelihoodOutput } from "@/ai/flows/assess-threat-likelihood";

interface AnalysisResultsProps {
  patterns: IdentifySuspiciousPatternsOutput;
  threat: AssessThreatLikelihoodOutput | null;
  isLoading: boolean;
}

export function AnalysisResults({ patterns, threat, isLoading }: AnalysisResultsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
        <div className="h-48 bg-muted rounded-xl col-span-1" />
        <div className="h-48 bg-muted rounded-xl col-span-2" />
      </div>
    );
  }

  if (!threat && patterns.length === 0) {
    return (
      <Card className="border-dashed border-muted bg-transparent">
        <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <Shield className="w-12 h-12 mb-4 opacity-20" />
          <p className="font-headline text-lg">Awaiting Script Analysis</p>
          <p className="text-sm">Upload or paste a PowerShell script to begin deobfuscation.</p>
        </CardContent>
      </Card>
    );
  }

  const getThreatColor = (level: string) => {
    switch (level) {
      case 'Critical': return 'text-destructive border-destructive bg-destructive/10';
      case 'High': return 'text-orange-500 border-orange-500 bg-orange-500/10';
      case 'Medium': return 'text-yellow-500 border-yellow-500 bg-yellow-500/10';
      default: return 'text-accent border-accent bg-accent/10';
    }
  };

  const getThreatIcon = (level: string) => {
    switch (level) {
      case 'Critical': return <AlertTriangle className="w-6 h-6" />;
      case 'High': return <AlertTriangle className="w-6 h-6" />;
      case 'Medium': return <AlertCircle className="w-6 h-6" />;
      default: return <ShieldCheck className="w-6 h-6" />;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      {/* Threat Summary */}
      <Card className="md:col-span-4 border-primary/20 bg-card overflow-hidden">
        <CardHeader className="border-b border-border/50 bg-muted/10">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" />
            THREAT ASSESSMENT
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {threat && (
            <div className="space-y-4">
              <div className={cn(
                "flex items-center gap-3 p-4 rounded-lg border",
                getThreatColor(threat.threatLikelihood)
              )}>
                {getThreatIcon(threat.threatLikelihood)}
                <div>
                  <div className="text-xs font-bold uppercase tracking-tighter opacity-70">Likelihood</div>
                  <div className="text-xl font-headline font-bold leading-none">{threat.threatLikelihood}</div>
                </div>
              </div>
              <div className="text-sm text-muted-foreground leading-relaxed italic">
                "{threat.explanation}"
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Identified Patterns */}
      <Card className="md:col-span-8 border-primary/20 bg-card">
        <CardHeader className="border-b border-border/50 bg-muted/10">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-accent" />
            SUSPICIOUS PATTERNS ({patterns.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-[300px] overflow-auto code-scrollbar">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 sticky top-0 text-left text-xs text-muted-foreground uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Pattern</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Line</th>
                  <th className="px-4 py-3">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {patterns.length > 0 ? patterns.map((p, idx) => (
                  <tr key={idx} className="hover:bg-primary/5 transition-colors">
                    <td className="px-4 py-3 font-code text-accent text-xs"><code>{p.pattern}</code></td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={cn(
                        "text-[10px] font-bold",
                        p.severity === 'High' ? 'border-destructive text-destructive' :
                        p.severity === 'Medium' ? 'border-orange-500 text-orange-500' : 'border-accent text-accent'
                      )}>
                        {p.severity}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground tabular-nums">{p.lineNumber || '-'}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{p.description}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                      No suspicious patterns identified.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
