'use client';

import { useState } from 'react';
import { ethers } from 'ethers';
import { loadFhevmInstance } from '../fhevm/loader';
import { createDecryptSignature } from '../fhevm/decryptHelper';

interface MatchComputeProps {
  contract: ethers.Contract | undefined;
  account: string | undefined;
  chainId: number | undefined;
  provider: ethers.BrowserProvider | undefined;
  peer: string;
  onMatchComputed?: (matched: boolean) => void;
}

export function MatchCompute({ contract, account, chainId, provider, peer, onMatchComputed }: MatchComputeProps) {
  const [matchResult, setMatchResult] = useState<string>('');
  const [encryptedMatchHandle, setEncryptedMatchHandle] = useState<string | null>(null);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [isComputing, setIsComputing] = useState(false);

  const computeAndReveal = async () => {
    if (!contract || !peer || !account || !chainId) return;
    
    setIsComputing(true);
    try {
      const isMutual = await (contract as any).isMutualInterest(peer);
      if (!isMutual) {
        setMatchResult('❌ Cannot compute match: Mutual interest required. Both parties must express interest first.');
        setIsComputing(false);
        return;
      }

      const tx = await (contract as any).computeAndRevealIfMutual(peer);
      await tx.wait();
      
      const enc = await (contract as any).getLastMatch(peer);
      setEncryptedMatchHandle(enc);
      
      await attemptDecryption(enc);
    } catch (error: any) {
      console.error('Compute match error:', error);
      const errorMessage = error.message || '';
      if (errorMessage.includes('NOT_MUTUAL')) {
        setMatchResult('❌ Mutual interest required. Both parties must express interest before computing.');
      } else if (errorMessage.includes('MISSING_PROFILE')) {
        setMatchResult('❌ Profile missing. Please ensure both parties have submitted their profiles.');
      } else {
        setMatchResult(`❌ Failed: ${errorMessage}`);
      }
    } finally {
      setIsComputing(false);
    }
  };

  const attemptDecryption = async (handle: string) => {
    if (!contract || !account || !chainId || !provider) return;
    
    setIsDecrypting(true);
    try {
      const instance = await loadFhevmInstance(chainId);
      if (!instance) {
        setMatchResult('✅ Match computed! Click "Decrypt Result" to reveal.');
        setIsDecrypting(false);
        return;
      }

      const signer = await provider.getSigner();
      const contractAddress = await contract.getAddress();

      if (!instance.userDecrypt) {
        setMatchResult('✅ Match computed! Click "Decrypt Result" to reveal.');
        setIsDecrypting(false);
        return;
      }

      const sig = await createDecryptSignature(
        instance,
        [contractAddress],
        signer,
        typeof window !== 'undefined' ? window.localStorage : undefined
      );

      if (!sig) {
        setMatchResult('✅ Match computed! Click "Decrypt Result" to reveal.');
        setIsDecrypting(false);
        return;
      }

      const res = await instance.userDecrypt(
        [{ handle, contractAddress }],
        sig.privateKey,
        sig.publicKey,
        sig.signature,
        sig.contractAddresses,
        sig.userAddress,
        sig.startTimestamp,
        sig.durationDays
      );

      const result = res[handle];
      let matched = false;
      if (typeof result === 'boolean') {
        matched = result;
      } else if (typeof result === 'number') {
        matched = result !== 0;
      } else if (typeof result === 'bigint') {
        matched = result !== 0n;
      } else if (typeof result === 'string') {
        matched = result !== '0' && result.toLowerCase() !== 'false';
      }
      
      setMatchResult(matched ? '✅ Match successful! You have a match!' : '❌ No match.');
      setEncryptedMatchHandle(null);
      if (onMatchComputed) onMatchComputed(matched);
    } catch (error: any) {
      console.error('Auto decrypt error:', error);
      setMatchResult('✅ Match computed! Click "Decrypt Result" to reveal.');
    } finally {
      setIsDecrypting(false);
    }
  };

  const decryptMatch = async () => {
    if (!encryptedMatchHandle || !contract || !account || !chainId || !provider) {
      setMatchResult('❌ No encrypted match handle available.');
      return;
    }

    setIsDecrypting(true);
    try {
      const instance = await loadFhevmInstance(chainId);
      if (!instance || !instance.userDecrypt) {
        setMatchResult('❌ FHEVM instance not available.');
        setIsDecrypting(false);
        return;
      }

      const signer = await provider.getSigner();
      const contractAddress = await contract.getAddress();

      const sig = await createDecryptSignature(
        instance,
        [contractAddress],
        signer,
        typeof window !== 'undefined' ? window.localStorage : undefined
      );

      if (!sig) {
        setMatchResult('❌ Failed to create decryption signature.');
        setIsDecrypting(false);
        return;
      }

      const res = await instance.userDecrypt(
        [{ handle: encryptedMatchHandle, contractAddress }],
        sig.privateKey,
        sig.publicKey,
        sig.signature,
        sig.contractAddresses,
        sig.userAddress,
        sig.startTimestamp,
        sig.durationDays
      );

      const result = res[encryptedMatchHandle];
      let matched = false;
      if (typeof result === 'boolean') {
        matched = result;
      } else if (typeof result === 'number') {
        matched = result !== 0;
      } else if (typeof result === 'bigint') {
        matched = result !== 0n;
      } else if (typeof result === 'string') {
        matched = result !== '0' && result.toLowerCase() !== 'false';
      }
      
      setMatchResult(matched ? '✅ Match successful! You have a match!' : '❌ No match.');
      setEncryptedMatchHandle(null);
      if (onMatchComputed) onMatchComputed(matched);
    } catch (error: any) {
      console.error('Decrypt error:', error);
      setMatchResult(`❌ Decryption failed: ${error.message || 'Unknown error'}`);
    } finally {
      setIsDecrypting(false);
    }
  };

  return (
    <div className="glass-card space-y-4">
      <div>
        <h2 className="section-title text-xl">Compute Match</h2>
        <p className="section-subtitle text-xs mb-4">Compute encrypted matching result with a peer who has mutual interest.</p>
      </div>

      <div className="mb-4">
        <label className="block text-slate-100 text-sm font-medium mb-2">Peer Address</label>
        <input
          className="input"
          value={peer}
          readOnly
          placeholder="0x..."
        />
      </div>

      <button
        className="btn btn-primary w-full"
        onClick={computeAndReveal}
        disabled={!account || !contract || !peer || isComputing || isDecrypting}
      >
        {isComputing ? 'Computing...' : 'Compute Match'}
      </button>

      {matchResult && (
        <div className={`p-4 rounded-lg ${
          matchResult.includes('✅ Match successful') 
            ? 'bg-green-500/10 border border-green-500/20'
            : matchResult.includes('❌')
            ? 'bg-red-500/10 border border-red-500/20'
            : 'bg-blue-500/10 border border-blue-500/20'
        }`}>
          <div className="flex items-center justify-between">
            <p className={`font-medium ${
              matchResult.includes('✅ Match successful')
                ? 'text-green-400'
                : matchResult.includes('❌')
                ? 'text-red-400'
                : 'text-blue-400'
            }`}>
              {matchResult}
            </p>
            {encryptedMatchHandle && matchResult.includes('computed') && (
              <button
                className="btn btn-primary ml-4"
                onClick={decryptMatch}
                disabled={isDecrypting}
              >
                {isDecrypting ? 'Decrypting...' : 'Decrypt Result'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

