"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, AlertTriangle, ShieldCheck, Shield, Zap } from "lucide-react";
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
          <p className="font-headline text-lg">Đang chờ phân tích</p>
          <p className="text-sm">Hãy tải lên hoặc dán mã nguồn để AI bắt đầu làm việc.</p>
        </CardContent>
      </Card>
    );
  }

  const getThreatColor = (level: string) => {
    const l = level.toLowerCase();
    if (l === 'critical' || l === 'nghiêm trọng') return 'text-destructive border-destructive bg-destructive/10';
    if (l === 'high' || l === 'cao') return 'text-orange-500 border-orange-500 bg-orange-500/10';
    if (l === 'medium' || l === 'trung bình') return 'text-yellow-500 border-yellow-500 bg-yellow-500/10';
    return 'text-accent border-accent bg-accent/10';
  };

  const getThreatIcon = (level: string) => {
    const l = level.toLowerCase();
    if (l === 'critical' || l === 'nghiêm trọng' || l === 'high' || l === 'cao') return <AlertTriangle className="w-6 h-6" />;
    if (l === 'medium' || l === 'trung bình') return <AlertCircle className="w-6 h-6" />;
    return <ShieldCheck className="w-6 h-6" />;
  };

  const translateThreatLevel = (level: string) => {
    switch (level) {
      case 'Critical': return 'Nghiêm trọng';
      case 'High': return 'Cao';
      case 'Medium': return 'Trung bình';
      case 'Low': return 'Thấp';
      default: return level;
    }
  };

  const translateSeverity = (severity?: string) => {
    switch (severity) {
      case 'High': return 'Cao';
      case 'Medium': return 'T.Bình';
      case 'Low': return 'Thấp';
      default: return severity || '-';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      {/* Threat Summary */}
      <Card className="md:col-span-4 border-primary/20 bg-card overflow-hidden">
        <CardHeader className="border-b border-border/50 bg-muted/10 py-3">
          <CardTitle className="text-xs font-bold flex items-center gap-2 uppercase tracking-widest text-foreground">
            <Zap className="w-4 h-4 text-primary" />
            Đánh giá nguy cơ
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
                  <div className="text-[10px] font-bold uppercase tracking-tighter opacity-70">Mức độ đe dọa</div>
                  <div className="text-xl font-headline font-bold leading-none">{translateThreatLevel(threat.threatLikelihood)}</div>
                </div>
              </div>
              <div className="text-sm text-muted-foreground leading-relaxed">
                <span className="text-primary font-bold mr-1">Phân tích:</span>
                {threat.explanation}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Identified Patterns */}
      <Card className="md:col-span-8 border-primary/20 bg-card">
        <CardHeader className="border-b border-border/50 bg-muted/10 py-3">
          <CardTitle className="text-xs font-bold flex items-center gap-2 uppercase tracking-widest text-foreground">
            <AlertCircle className="w-4 h-4 text-accent" />
            Dấu hiệu nghi ngờ ({patterns.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-[350px] overflow-auto code-scrollbar">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 sticky top-0 text-left text-[10px] text-muted-foreground uppercase tracking-widest">
                <tr>
                  <th className="px-4 py-3">Mẫu lệnh</th>
                  <th className="px-4 py-3">Mức độ</th>
                  <th className="px-4 py-3">Dòng</th>
                  <th className="px-4 py-3">Giải thích</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {patterns.length > 0 ? patterns.map((p, idx) => (
                  <tr key={idx} className="hover:bg-primary/5 transition-colors">
                    <td className="px-4 py-3 font-code text-accent text-xs"><code>{p.pattern}</code></td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={cn(
                        "text-[9px] font-bold py-0 h-5",
                        p.severity === 'High' ? 'border-destructive text-destructive bg-destructive/5' :
                        p.severity === 'Medium' ? 'border-orange-500 text-orange-500 bg-orange-500/5' : 'border-accent text-accent bg-accent/5'
                      )}>
                        {translateSeverity(p.severity)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground tabular-nums text-xs">{p.lineNumber || '-'}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs leading-snug">{p.description}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="px-4 py-12 text-center text-muted-foreground italic">
                      Không phát hiện dấu hiệu bất thường nào.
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
