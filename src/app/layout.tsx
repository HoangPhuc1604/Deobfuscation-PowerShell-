import type {Metadata} from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Nguyễn Thành Nam | Giải mã & Phân tích PowerShell',
  description: 'Tự động giải mã các tệp tin PowerShell để phát hiện mã độc fileless bằng AI tiên tiến.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=Source+Code+Pro:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased min-h-screen bg-background text-foreground selection:bg-primary/30 selection:text-primary-foreground">
        {children}
      </body>
    </html>
  );
}
