import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'አቃቂ ቃሊቲ · Civic OS — የዲጂታል ሰነድና መዋቅር ስርዓት',
  description: 'የአቃቂ ቃሊቲ ክ/ከተማ ብልፅግና ፓርቲ ቅ/ጽ/ቤት ዲጂታል አሰራር እና የመዋቅር አስተዳደር መድረክ',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="am">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Noto+Sans+Ethiopic:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#F7F5F0] text-[#14161F] antialiased font-sans selection:bg-[#1E3A8A] selection:text-white">
        {children}
      </body>
    </html>
  );
}
