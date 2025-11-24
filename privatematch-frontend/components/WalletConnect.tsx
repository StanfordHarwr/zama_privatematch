'use client';

import { useEffect, useState } from 'react';
import { ethers } from 'ethers';

interface WalletConnectProps {
  onConnected?: (provider: ethers.BrowserProvider, account: string, chainId: number) => void;
}

export function WalletConnect({ onConnected }: WalletConnectProps) {
  const [account, setAccount] = useState<string | undefined>();
  const [chainId, setChainId] = useState<number | undefined>();
  const [provider, setProvider] = useState<ethers.BrowserProvider | undefined>();

  useEffect(() => {
    const anyWindow = window as any;
    const eth = anyWindow.ethereum;
    if (!eth) return;

    (async () => {
      try {
        const accs: string[] = await eth.request({ method: 'eth_accounts' });
        if (accs && accs.length > 0) {
          setAccount(accs[0]);
          localStorage.setItem('wallet.lastAccounts', JSON.stringify(accs));
          localStorage.setItem('wallet.connected', 'true');
        }
        const chainHex = await eth.request({ method: 'eth_chainId' });
        const cid = parseInt(chainHex, 16);
        setChainId(cid);
        localStorage.setItem('wallet.lastChainId', String(cid));
        const prov = new ethers.BrowserProvider(eth);
        setProvider(prov);
        if (accs && accs.length > 0 && onConnected) {
          onConnected(prov, accs[0], cid);
        }
      } catch {}
    })();

    const onAccountsChanged = (accs: string[]) => {
      const addr = accs?.[0] || undefined;
      setAccount(addr);
      if (addr) {
        localStorage.setItem('wallet.lastAccounts', JSON.stringify(accs));
        localStorage.setItem('wallet.connected', 'true');
        if (onConnected && provider && chainId) {
          onConnected(provider, addr, chainId);
        }
      } else {
        localStorage.setItem('wallet.connected', 'false');
        localStorage.removeItem('wallet.lastAccounts');
      }
    };

    const onChainChanged = (hex: string) => {
      const cid = parseInt(hex, 16);
      setChainId(cid);
      localStorage.setItem('wallet.lastChainId', String(cid));
      window.location.reload();
    };

    eth?.on?.('accountsChanged', onAccountsChanged);
    eth?.on?.('chainChanged', onChainChanged);
    
    return () => {
      eth?.removeListener?.('accountsChanged', onAccountsChanged);
      eth?.removeListener?.('chainChanged', onChainChanged);
    };
  }, []);

  const connect = async () => {
    const anyWindow = window as any;
    const accs: string[] = await anyWindow.ethereum.request({ method: 'eth_requestAccounts' });
    const addr = accs[0];
    setAccount(addr);
    localStorage.setItem('wallet.lastConnectorId', 'eip6963:injected');
    localStorage.setItem('wallet.lastAccounts', JSON.stringify(accs));
    localStorage.setItem('wallet.connected', 'true');
    
    const chainHex = await anyWindow.ethereum.request({ method: 'eth_chainId' });
    const cid = parseInt(chainHex, 16);
    setChainId(cid);
    const prov = new ethers.BrowserProvider(anyWindow.ethereum);
    setProvider(prov);
    
    if (onConnected) {
      onConnected(prov, addr, cid);
    }
  };

  if (!account) {
    return (
      <div className="glass-card text-center py-8">
        <h2 className="text-xl font-semibold text-white mb-4">Connect Your Wallet</h2>
        <p className="text-slate-300 mb-6">Connect to start using PrivateMatch</p>
        <button className="btn btn-primary" onClick={connect}>
          Connect Wallet
        </button>
      </div>
    );
  }

  return (
    <div className="glass-card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">Wallet</p>
          <p className="text-white font-mono">{account.slice(0, 6)}...{account.slice(-4)}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-400">Network</p>
          <p className="text-white">{chainId === 31337 ? 'Localhost' : chainId === 11155111 ? 'Sepolia' : `Chain ${chainId}`}</p>
        </div>
      </div>
    </div>
  );
}


