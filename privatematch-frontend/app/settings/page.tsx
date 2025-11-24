'use client';

export default function SettingsPage() {
  const clearLocal = () => {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('wallet.') || k.startsWith('fhevm.decryptionSignature.'));
    for (const k of keys) localStorage.removeItem(k);
    alert('Local wallet persistence and decryption signatures cleared.');
  };

  return (
    <div className="space-y-6">
      <div className="glass-card">
        <h1 className="section-title">Settings</h1>
        <p className="section-subtitle">Network and relayer are determined at runtime. You can clear local persistence here.</p>
      </div>
      <div className="glass-card">
        <button className="btn btn-secondary" onClick={clearLocal}>
          Clear Local Wallet & Decryption Signatures
        </button>
      </div>
    </div>
  );
}



