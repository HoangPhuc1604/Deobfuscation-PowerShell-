"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, AlertTriangle, ShieldCheck, Shield, Zap, ChevronRight, Info } from "lucide-react";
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
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 animate-pulse">
        <div className="h-64 bg-muted rounded-2xl col-span-4" />
        <div className="h-64 bg-muted rounded-2xl col-span-8" />
      </div>
    );
  }

  if (!threat && patterns.length === 0) {
    return (
      <Card className="border-dashed border-border/50 bg-transparent py-16">
        <CardContent className="flex flex-col items-center justify-center text-muted-foreground">
          <Shield className="w-16 h-16 mb-6 opacity-10" />
          <h3 className="font-headline text-xl font-bold uppercase tracking-tight text-foreground/50">Chưa có kết quả phân tích</h3>
          <p className="text-xs max-w-xs text-center mt-2 leading-relaxed">
            Hệ thống đang ở trạng thái chờ. Hãy bắt đầu quét để AI cung cấp báo cáo chi tiết về mức độ đe dọa.
          </p>
        </CardContent>
      </Card>
    );
  }

  const getThreatStyles = (level: string) => {
    const l = level.toLowerCase();
    if (l === 'critical' || l === 'nghiêm trọng') return 'text-destructive border-destructive/30 bg-destructive/5 shadow-[0_0_20px_rgba(239,68,68,0.1)]';
    if (l === 'high' || l === 'cao') return 'text-orange-500 border-orange-500/30 bg-orange-500/5 shadow-[0_0_20px_rgba(249,115,22,0.1)]';
    if (l === 'medium' || l === 'trung bình') return 'text-yellow-500 border-yellow-500/30 bg-yellow-500/5';
    return 'text-accent border-accent/30 bg-accent/5';
  };

  const translateThreatLevel = (level: string) => {
    switch (level) {
      case 'Critical': return 'NGHIÊM TRỌNG';
      case 'High': return 'CAO';
      case 'Medium': return 'TRUNG BÌNH';
      case 'Low': return 'THẤP';
      default: return level.toUpperCase();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Cột trái: Đánh giá nguy cơ Pro */}
      <div className="lg:col-span-4 space-y-6">
        <Card className={cn(
          "border-2 transition-all duration-500 overflow-hidden",
          threat ? getThreatStyles(threat.threatLikelihood) : "border-border/50"
        )}>
          <CardHeader className="border-b border-current/10 py-4 bg-current/5">
            <CardTitle className="text-[10px] font-black flex items-center gap-2 uppercase tracking-[0.2em]">
              <Zap className="w-4 h-4" />
              Chỉ số rủi ro
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-8 pb-8 text-center">
            {threat && (
              <div className="space-y-6">
                <div className="inline-flex flex-col items-center">
                  <div className="text-[10px] font-bold uppercase opacity-60 mb-1">Cấp độ đe dọa</div>
                  <div className="text-4xl font-headline font-black tracking-tighter leading-none">{translateThreatLevel(threat.threatLikelihood)}</div>
                </div>
                
                <div className="h-px bg-current/10 w-2/3 mx-auto" />
                
                <div className="text-left space-y-4">
                  <div>
                    <div className="text-[10px] font-bold uppercase opacity-60 flex items-center gap-2 mb-2">
                      <Info className="w-3 h-3" /> Phân tích AI
                    </div>
                    <p className="text-xs leading-relaxed font-medium text-foreground/80">{threat.explanation}</p>
                  </div>

                  {threat.recommendations && threat.recommendations.length > 0 && (
                    <div className="bg-current/10 p-4 rounded-xl border border-current/10">
                      <div className="text-[10px] font-black uppercase mb-3 flex items-center gap-2">
                        <ShieldCheck className="w-3 h-3" /> Khuyến nghị ứng phó
                      </div>
                      <ul className="space-y-2">
                        {threat.recommendations.map((rec, i) => (
                          <li key={i} className="text-[11px] flex items-start gap-2 leading-snug">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-current shrink-0" />
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Cột phải: Danh sách dấu hiệu Pro Table */}
      <Card className="lg:col-span-8 border-border/50 bg-card/30 backdrop-blur-sm overflow-hidden">
        <CardHeader className="border-b border-border/50 bg-muted/20 py-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-[10px] font-black flex items-center gap-2 uppercase tracking-[0.2em]">
              <AlertCircle className="w-4 h-4 text-accent" />
              Chi tiết kỹ thuật ({patterns.length})
            </CardTitle>
            <div className="flex gap-1">
              <span className="w-2 h-2 rounded-full bg-destructive" />
              <span className="w-2 h-2 rounded-full bg-orange-500" />
              <span className="w-2 h-2 rounded-full bg-accent" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-[550px] overflow-auto code-scrollbar">
            <table className="w-full text-left">
              <thead className="bg-muted/50 sticky top-0 text-[10px] text-muted-foreground font-black uppercase tracking-widest border-b border-border/50">
                <tr>
                  <th className="px-6 py-4">Mẫu lệnh / Code</th>
                  <th className="px-6 py-4">MITRE Technique</th>
                  <th className="px-6 py-4">Mức độ</th>
                  <th className="px-6 py-4">Dòng</th>
                  <th className="px-6 py-4">Phân tích kỹ thuật</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {patterns.length > 0 ? patterns.map((p, idx) => (
                  <tr key={idx} className="group hover:bg-primary/5 transition-all">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-accent group-hover:scale-150 transition-transform" />
                        <code className="text-xs font-code text-accent bg-accent/5 px-2 py-1 rounded border border-accent/10 truncate max-w-[200px]">{p.pattern}</code>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-[10px] font-mono font-bold text-muted-foreground/80">{p.mitreTechnique || 'N/A'}</span>
                    </td>
                    <td className="px-6 py-5">
                      <Badge variant="outline" className={cn(
                        "text-[9px] font-black py-0.5 h-6 rounded-md",
                        p.severity === 'High' ? 'border-destructive/50 text-destructive bg-destructive/5' :
                        p.severity === 'Medium' ? 'border-orange-500/50 text-orange-500 bg-orange-500/5' : 'border-accent/50 text-accent bg-accent/5'
                      )}>
                        {p.severity === 'High' ? 'CAO' : p.severity === 'Medium' ? 'TRUNG BÌNH' : 'THẤP'}
                      </Badge>
                    </td>
                    <td className="px-6 py-5 text-muted-foreground tabular-nums text-xs font-bold">{p.lineNumber || '-'}</td>
                    <td className="px-6 py-5">
                      <p className="text-[11px] text-muted-foreground leading-relaxed max-w-sm font-medium">{p.description}</p>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-24 text-center">
                      <ShieldCheck className="w-12 h-12 mx-auto mb-4 text-green-500/20" />
                      <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest italic">An toàn: Không tìm thấy dấu hiệu mã độc</p>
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
