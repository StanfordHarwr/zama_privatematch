'use client';

import { useState } from 'react';
import { ethers } from 'ethers';
import { loadFhevmInstance } from '../fhevm/loader';

interface ProfileFormProps {
  contract: ethers.Contract | undefined;
  account: string | undefined;
  chainId: number | undefined;
  provider: ethers.BrowserProvider | undefined;
  onSuccess?: () => void;
}

export function ProfileForm({ contract, account, chainId, provider, onSuccess }: ProfileFormProps) {
  const [age, setAge] = useState<number>(25);
  const [minAge, setMinAge] = useState<number>(22);
  const [maxAge, setMaxAge] = useState<number>(30);
  const [interests, setInterests] = useState<number>(5);
  const [status, setStatus] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitProfile = async () => {
    if (!contract || !account || !chainId || !provider) {
      setStatus('❌ Wallet not connected');
      return;
    }
    
    setIsSubmitting(true);
    setStatus('');
    
    try {
      const instance = await loadFhevmInstance(chainId);
      if (!instance) {
        setStatus('❌ FHEVM instance not available. Ensure Hardhat node is running.');
        setIsSubmitting(false);
        return;
      }

      const contractAddress = await contract.getAddress();
      const bit = 1n << BigInt(interests);
      
      const enc = await instance
        .createEncryptedInput(contractAddress, account)
        .add32(age)
        .add32(minAge)
        .add32(maxAge)
        .add256(bit)
        .encrypt();
      
      const tx = await (contract as any).registerProfile(enc.handles[0], enc.handles[1], enc.handles[2], enc.handles[3], enc.inputProof);
      await tx.wait();
      
      setStatus('✅ Profile submitted successfully!');
      if (onSuccess) onSuccess();
    } catch (error: any) {
      console.error('Submit profile error:', error);
      setStatus(`❌ Failed: ${error.message || 'Unknown error'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="glass-card space-y-6">
      <div>
        <h2 className="section-title text-xl">Your Profile</h2>
        <p className="section-subtitle text-xs mb-6">Your preferences will be encrypted and stored on-chain.</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-slate-100 text-sm font-medium mb-2">Your Age</label>
          <input
            type="number"
            className="input"
            value={age}
            onChange={e => setAge(Number(e.target.value))}
            placeholder="25"
            min="18"
            max="100"
          />
        </div>
        <div>
          <label className="block text-slate-100 text-sm font-medium mb-2">Preferred Min Age</label>
          <input
            type="number"
            className="input"
            value={minAge}
            onChange={e => setMinAge(Number(e.target.value))}
            placeholder="22"
            min="18"
            max="100"
          />
        </div>
        <div>
          <label className="block text-slate-100 text-sm font-medium mb-2">Preferred Max Age</label>
          <input
            type="number"
            className="input"
            value={maxAge}
            onChange={e => setMaxAge(Number(e.target.value))}
            placeholder="30"
            min="18"
            max="100"
          />
        </div>
        <div>
          <label className="block text-slate-100 text-sm font-medium mb-2">Interest Bit Index (0-255)</label>
          <input
            type="number"
            className="input"
            value={interests}
            onChange={e => setInterests(Number(e.target.value))}
            placeholder="5"
            min="0"
            max="255"
          />
        </div>
      </div>

      <button
        className="btn btn-primary w-full"
        onClick={submitProfile}
        disabled={!account || !contract || isSubmitting}
      >
        {isSubmitting ? 'Submitting...' : 'Encrypt & Submit Profile'}
      </button>

      {status && (
        <div className={`p-3 rounded-lg text-sm ${
          status.includes('✅') 
            ? 'bg-green-500/10 border border-green-500/20 text-green-300'
            : 'bg-red-500/10 border border-red-500/20 text-red-300'
        }`}>
          {status}
        </div>
      )}
    </div>
  );
}

