import "./globals.css";

export const metadata = {
  title: 'PrivateMatch',
  description: 'FHE Encrypted Matching dApp'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-950/95 border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="font-bold text-xl text-white">PrivateMatch</div>
              <nav className="flex gap-6">
                <a className="navlink" href="/">Home</a>
                <a className="navlink" href="/profile/">Profile</a>
                <a className="navlink" href="/match/">Match</a>
                <a className="navlink" href="/history/">History</a>
                <a className="navlink" href="/settings/">Settings</a>
              </nav>
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}


