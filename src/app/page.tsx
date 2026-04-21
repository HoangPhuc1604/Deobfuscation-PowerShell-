"use client"

import React, { useState, useRef, useEffect } from 'react';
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
  Loader2,
  History,
  LayoutDashboard,
  Settings,
  BookOpen,
  PieChart,
  BadgeAlert,
  Save
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { 
  SidebarProvider, 
  Sidebar, 
  SidebarContent, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton,
  SidebarInset,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { IdentifySuspiciousPatternsOutput } from "@/ai/flows/identify-suspicious-patterns";
import type { AssessThreatLikelihoodOutput } from "@/ai/flows/assess-threat-likelihood";

interface ScanHistoryItem {
  id: string;
  timestamp: string;
  fileName: string;
  threatLevel: string;
  patternsFound: number;
}

export default function NguyenThanhNamPro() {
  const [originalScript, setOriginalScript] = useState('');
  const [deobfuscatedScript, setDeobfuscatedScript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [patterns, setPatterns] = useState<IdentifySuspiciousPatternsOutput>([]);
  const [threat, setThreat] = useState<AssessThreatLikelihoodOutput | null>(null);
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [currentView, setCurrentView] = useState<'dashboard' | 'history' | 'settings' | 'docs'>('dashboard');
  const [fileName, setFileName] = useState('New Script');
  
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load history from local storage
  useEffect(() => {
    const savedHistory = localStorage.getItem('scan_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  const saveToHistory = (threatLevel: string, patternCount: number) => {
    const newItem: ScanHistoryItem = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString('vi-VN'),
      fileName: fileName,
      threatLevel: threatLevel,
      patternsFound: patternCount
    };
    const updatedHistory = [newItem, ...history].slice(0, 20);
    setHistory(updatedHistory);
    localStorage.setItem('scan_history', JSON.stringify(updatedHistory));
  };

  const handleDeobfuscate = async () => {
    if (!originalScript.trim()) {
      toast({ title: "Thiếu dữ liệu", description: "Vui lòng nhập mã PowerShell cần phân tích." });
      return;
    }

    setIsProcessing(true);
    try {
      const cleanScript = PowerShellDeobfuscator.deobfuscate(originalScript);
      setDeobfuscatedScript(cleanScript);

      const identifiedPatterns = await identifySuspiciousPatterns({ deobfuscatedScript: cleanScript });
      setPatterns(identifiedPatterns);

      const threatAssessment = await assessThreatLikelihood({
        deobfuscatedScript: cleanScript,
        identifiedPatterns: identifiedPatterns.map(p => p.pattern)
      });
      setThreat(threatAssessment);

      saveToHistory(threatAssessment.threatLikelihood, identifiedPatterns.length);

      toast({ title: "Phân tích PRO hoàn tất", description: "Hệ thống đã bóc tách và đánh giá rủi ro thành công." });
    } catch (error: any) {
      console.error(error);
      toast({ 
        variant: "destructive", 
        title: "Lỗi phân tích chuyên sâu", 
        description: "AI đang gặp sự cố kết nối hoặc quá tải. Thử lại sau giây lát." 
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setOriginalScript(event.target?.result as string || '');
      toast({ title: "Đã tải tệp", description: `Tệp ${file.name} đã sẵn sàng phân tích.` });
    };
    reader.readAsText(file);
  };

  const handleClear = () => {
    setOriginalScript('');
    setDeobfuscatedScript('');
    setPatterns([]);
    setThreat(null);
    setFileName('New Script');
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background text-foreground w-full">
        {/* Sidebar Pro */}
        <Sidebar variant="inset" collapsible="icon">
          <SidebarHeader className="border-b border-border/50 py-6">
            <div className="flex items-center gap-3 px-4">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                <ShieldCheck className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                <span className="font-bold text-sm tracking-tight leading-none uppercase">Nguyễn Thành <span className="text-primary">Nam</span></span>
                <span className="text-[10px] text-muted-foreground font-bold mt-1">PRO ANALYTICS v2.0</span>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="px-4 text-[10px] font-bold uppercase tracking-widest opacity-50">Menu chính</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} tooltip="Bảng điều khiển">
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Bảng điều khiển</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive={currentView === 'history'} onClick={() => setCurrentView('history')} tooltip="Lịch sử quét">
                    <History className="w-4 h-4" />
                    <span>Lịch sử quét</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive={currentView === 'docs'} onClick={() => setCurrentView('docs')} tooltip="Tài liệu API">
                    <BookOpen className="w-4 h-4" />
                    <span>Tài liệu & API</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>

            <SidebarGroup className="mt-4">
              <SidebarGroupLabel className="px-4 text-[10px] font-bold uppercase tracking-widest opacity-50">Công cụ PRO</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Phân tích MITRE">
                    <PieChart className="w-4 h-4 text-accent" />
                    <span>Thống kê MITRE</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Threat Intelligence">
                    <BadgeAlert className="w-4 h-4 text-primary" />
                    <span>Threat Intel</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="border-t border-border/50 p-4">
            <SidebarMenuButton onClick={() => setCurrentView('settings')}>
              <Settings className="w-4 h-4" />
              <span>Cài đặt hệ thống</span>
            </SidebarMenuButton>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset>
          <header className="sticky top-0 z-30 flex h-16 items-center border-b border-border/50 bg-background/80 backdrop-blur-md px-6 justify-between">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-bold font-headline uppercase tracking-tight">
                {currentView === 'dashboard' ? 'Phân tích mã nguồn' : 
                 currentView === 'history' ? 'Lịch sử quét hệ thống' : 
                 currentView === 'docs' ? 'Tài liệu hướng dẫn' : 'Cài đặt'}
              </h2>
              {currentView === 'dashboard' && <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 uppercase text-[9px] font-black px-2 py-0.5">PRO VERSION</Badge>}
            </div>
            
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" className="hidden md:flex gap-2 text-xs border-primary/20 hover:bg-primary/5">
                <Save className="w-3 h-3" />
                Lưu phiên làm việc
              </Button>
              <div className="h-4 w-px bg-border mx-2" />
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center border border-border">
                  <span className="text-[10px] font-bold">NTN</span>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 p-6 lg:p-10 space-y-10">
            {currentView === 'dashboard' ? (
              <>
                {/* Stats Cards Pro */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <Card className="border-primary/10 bg-card/50">
                    <CardHeader className="py-4 px-6 flex flex-row items-center justify-between">
                      <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Tổng số lệnh quét</CardTitle>
                      <LayoutDashboard className="w-4 h-4 text-primary" />
                    </CardHeader>
                    <CardContent className="px-6 pb-4">
                      <div className="text-2xl font-bold font-headline">{history.length}</div>
                      <p className="text-[10px] text-muted-foreground mt-1 text-green-500">+12% so với tháng trước</p>
                    </CardContent>
                  </Card>
                  <Card className="border-primary/10 bg-card/50">
                    <CardHeader className="py-4 px-6 flex flex-row items-center justify-between">
                      <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Độ chính xác AI</CardTitle>
                      <Zap className="w-4 h-4 text-accent" />
                    </CardHeader>
                    <CardContent className="px-6 pb-4">
                      <div className="text-2xl font-bold font-headline">99.8%</div>
                      <p className="text-[10px] text-muted-foreground mt-1">Gemini 1.5 Flash Pro Model</p>
                    </CardContent>
                  </Card>
                  <Card className="border-primary/10 bg-card/50">
                    <CardHeader className="py-4 px-6 flex flex-row items-center justify-between">
                      <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Mẫu độc hại tìm thấy</CardTitle>
                      <BadgeAlert className="w-4 h-4 text-destructive" />
                    </CardHeader>
                    <CardContent className="px-6 pb-4">
                      <div className="text-2xl font-bold font-headline">{history.filter(h => h.threatLevel === 'Critical' || h.threatLevel === 'High').length}</div>
                      <p className="text-[10px] text-muted-foreground mt-1 text-destructive">Cần chú ý ngay lập tức</p>
                    </CardContent>
                  </Card>
                  <Card className="border-primary/10 bg-card/50">
                    <CardHeader className="py-4 px-6 flex flex-row items-center justify-between">
                      <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Thời gian phản hồi</CardTitle>
                      <Loader2 className="w-4 h-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent className="px-6 pb-4">
                      <div className="text-2xl font-bold font-headline">~1.2s</div>
                      <p className="text-[10px] text-muted-foreground mt-1">Độ trễ thấp (Edge Network)</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Main Action Bar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-muted/20 p-6 rounded-2xl border border-primary/10 shadow-sm">
                  <div className="flex items-center space-x-3">
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept=".ps1,.txt" 
                      onChange={handleFileUpload} 
                    />
                    <Button 
                      variant="outline" 
                      className="gap-2 border-primary/20 hover:border-primary font-bold text-xs uppercase"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <FileUp className="w-4 h-4" />
                      Tải tệp tin (.ps1)
                    </Button>
                    <Button variant="ghost" onClick={handleClear} className="gap-2 text-muted-foreground hover:text-destructive text-xs uppercase font-bold">
                      <Trash2 className="w-4 h-4" />
                      Làm mới
                    </Button>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-right hidden lg:block mr-2">
                      <p className="text-[10px] text-muted-foreground font-bold uppercase">Tệp hiện tại</p>
                      <p className="text-xs font-mono font-bold truncate max-w-[150px]">{fileName}</p>
                    </div>
                    <Button 
                      size="lg" 
                      onClick={handleDeobfuscate} 
                      disabled={isProcessing}
                      className="bg-accent text-accent-foreground hover:brightness-110 font-black px-10 shadow-[0_0_25px_rgba(117,227,255,0.3)] transition-all active:scale-95 uppercase text-xs"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                          Đang phân tích sâu...
                        </>
                      ) : (
                        <>
                          <Play className="w-5 h-5 mr-3 fill-current" />
                          Bắt đầu phân tích PRO
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-[600px]">
                  <CodeEditor
                    label="Mã nguồn làm rối (INPUT)"
                    placeholder="Dán mã PowerShell hoặc tải tệp lên..."
                    value={originalScript}
                    onChange={setOriginalScript}
                  />
                  <div className="relative group h-full">
                    <CodeEditor
                      label="Mã nguồn sau giải mã (DEOBFUSCATED)"
                      value={deobfuscatedScript}
                      readOnly
                      highlightPatterns={patterns}
                    />
                    {!deobfuscatedScript && !isProcessing && (
                      <div className="absolute inset-0 flex items-center justify-center bg-background/40 backdrop-blur-[2px] rounded-lg">
                        <div className="text-center p-8 border border-dashed border-border/50 rounded-2xl bg-card/30 max-w-sm">
                          <Terminal className="w-16 h-16 mx-auto mb-6 text-muted-foreground opacity-20" />
                          <h3 className="font-headline font-bold text-lg mb-2">Sẵn sàng phân tích</h3>
                          <p className="text-muted-foreground text-xs leading-relaxed">
                            Mã nguồn sau khi được giải mã chuyên sâu sẽ hiển thị tại đây để bạn đối chiếu.
                          </p>
                        </div>
                      </div>
                    )}
                    {isProcessing && (
                      <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-xl rounded-lg z-20">
                        <div className="text-center space-y-6">
                          <div className="relative inline-block">
                            <Loader2 className="w-16 h-16 text-primary animate-spin" />
                            <ShieldCheck className="w-8 h-8 text-accent absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                          </div>
                          <div>
                            <p className="font-headline text-2xl font-black uppercase tracking-tighter">Bóc tách mã nguồn...</p>
                            <div className="flex justify-center gap-1 mt-3">
                              <span className="w-2 h-2 rounded-full bg-primary animate-bounce delay-0" />
                              <span className="w-2 h-2 rounded-full bg-accent animate-bounce delay-150" />
                              <span className="w-2 h-2 rounded-full bg-primary animate-bounce delay-300" />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <section className="space-y-6 pb-10">
                  <div className="flex items-center justify-between border-b border-border/50 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center border border-accent/20">
                        <Zap className="w-5 h-5 text-accent" />
                      </div>
                      <div>
                        <h2 className="text-xl font-headline font-black uppercase tracking-tight">Trí tuệ nhân tạo (PRO Report)</h2>
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Phân tích chuyên sâu & MITRE ATT&CK Mapping</p>
                      </div>
                    </div>
                    {deobfuscatedScript && (
                      <Button variant="outline" size="sm" onClick={() => {
                        const blob = new Blob([deobfuscatedScript], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `report_${new Date().getTime()}.ps1`;
                        a.click();
                      }} className="text-xs font-bold border-primary/20 uppercase">
                        <Download className="w-4 h-4 mr-2" /> Xuất báo cáo .ps1
                      </Button>
                    )}
                  </div>
                  <AnalysisResults patterns={patterns} threat={threat} isLoading={isProcessing} />
                </section>
              </>
            ) : currentView === 'history' ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {history.length > 0 ? history.map((item) => (
                    <Card key={item.id} className="border-border/50 hover:border-primary/30 transition-all cursor-pointer bg-card/30 backdrop-blur-sm group">
                      <CardHeader className="p-4 border-b border-border/50">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${
                              item.threatLevel === 'Critical' || item.threatLevel === 'High' ? 'bg-destructive/10' : 'bg-green-500/10'
                            }`}>
                              <History className={`w-4 h-4 ${
                                item.threatLevel === 'Critical' || item.threatLevel === 'High' ? 'text-destructive' : 'text-green-500'
                              }`} />
                            </div>
                            <div>
                              <p className="text-xs font-bold truncate max-w-[120px]">{item.fileName}</p>
                              <p className="text-[10px] text-muted-foreground">{item.timestamp}</p>
                            </div>
                          </div>
                          <Badge variant="outline" className={`text-[8px] font-black uppercase ${
                            item.threatLevel === 'Critical' ? 'border-destructive text-destructive' :
                            item.threatLevel === 'High' ? 'border-orange-500 text-orange-500' : 'border-accent text-accent'
                          }`}>{item.threatLevel}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="text-[10px] font-bold uppercase text-muted-foreground">Phát hiện: <span className="text-foreground">{item.patternsFound} mẫu nghi ngờ</span></div>
                        <Button variant="ghost" size="sm" className="h-7 text-[10px] font-black uppercase tracking-widest group-hover:text-primary">Xem lại</Button>
                      </CardContent>
                    </Card>
                  )) : (
                    <div className="col-span-full py-20 text-center">
                      <History className="w-16 h-16 mx-auto mb-6 text-muted-foreground opacity-20" />
                      <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest">Chưa có lịch sử quét nào</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center py-40">
                <div className="text-center">
                  <Settings className="w-16 h-16 mx-auto mb-6 text-primary animate-pulse" />
                  <p className="text-muted-foreground font-bold uppercase tracking-widest">Tính năng đang được cấu hình cho phiên bản Enterprise</p>
                </div>
              </div>
            )}
          </main>

          <footer className="border-t border-border/40 py-8 bg-muted/10">
            <div className="px-10 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex flex-col">
                <div className="text-foreground text-[10px] font-black uppercase tracking-tight">
                  © 2024 NGUYỄN THÀNH NAM SECURE ANALYTICS. PRO SUITE v2.0
                </div>
                <div className="text-muted-foreground text-[9px] font-bold mt-1 uppercase">Hệ thống phân tích mã độc PowerShell & Giải mã Fileless nâng cao</div>
              </div>
              <div className="flex items-center space-x-8 text-[9px] font-black font-headline uppercase tracking-widest text-muted-foreground">
                <a href="#" className="hover:text-primary transition-colors flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> SECURITY</a>
                <a href="#" className="hover:text-primary transition-colors">GDPR COMPLIANT</a>
                <a href="#" className="hover:text-primary transition-colors">API STATUS</a>
              </div>
            </div>
          </footer>
        </SidebarInset>
      </div>
      <Toaster />
    </SidebarProvider>
  );
}
