import type { Metadata } from 'next';
import './globals.css';
import { ToastProvider } from '@/components/ui/Toast';

export const metadata: Metadata = {
  title: 'Business Workflow',
  description: 'Manage businesses through the sales workflow',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          {/* Nav */}
          <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-sand-dark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-terracotta flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" viewBox="0 0 16 16" fill="none">
                    <path d="M2 12V6l6-4 6 4v6l-6 3-6-3z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
                  </svg>
                </div>
                <span className="text-sm font-semibold text-onyx tracking-tight">Business Workflow</span>
              </div>
            </div>
          </header>
          <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">{children}</main>
        </ToastProvider>
      </body>
    </html>
  );
}
