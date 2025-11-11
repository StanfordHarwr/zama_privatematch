'use client';

export default function Page() {
  return (
    <div className="space-y-8">
      <div className="glass-card space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-white mb-3">PrivateMatch</h1>
          <p className="text-slate-100 text-lg">Encrypted matching using FHE. Only reveal success.</p>
          <p className="text-slate-300 text-sm mt-2">Built with FHEVM by Zama</p>
        </div>
        <a className="btn btn-primary inline-block" href="/profile/">Get Started</a>
      </div>
      
      <div className="grid md:grid-cols-3 gap-6">
        <div className="glass-card">
          <h2 className="text-xl font-semibold text-white mb-2">🔒 Private</h2>
          <p className="text-slate-100 text-sm">Your preferences remain encrypted on-chain</p>
        </div>
        <div className="glass-card">
          <h2 className="text-xl font-semibold text-white mb-2">🎯 Match</h2>
          <p className="text-slate-100 text-sm">Computation happens in encrypted space</p>
        </div>
        <div className="glass-card">
          <h2 className="text-xl font-semibold text-white mb-2">✨ Reveal</h2>
          <p className="text-slate-100 text-sm">Only successful matches are revealed</p>
        </div>
      </div>
    </div>
  );
}


