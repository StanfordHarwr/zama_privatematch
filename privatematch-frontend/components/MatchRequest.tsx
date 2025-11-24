'use client';

import { useState } from 'react';
import { ethers } from 'ethers';

interface MatchRequestProps {
  contract: ethers.Contract | undefined;
  account: string | undefined;
  onInterestExpressed?: () => void;
}

export function MatchRequest({ contract, account, onInterestExpressed }: MatchRequestProps) {
  const [peer, setPeer] = useState<string>('');
  const [interestStatus, setInterestStatus] = useState<string>('');
  const [isCheckingInterest, setIsCheckingInterest] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const requestMatch = async () => {
    if (!contract || !peer) return;
    setIsSubmitting(true);
    try {
      const tx = await (contract as any).expressInterest(peer);
      await tx.wait();
      setInterestStatus('✅ Interest expressed! Now wait for the peer to express interest back.');
      if (onInterestExpressed) onInterestExpressed();
    } catch (error: any) {
      console.error('Express interest error:', error);
      setInterestStatus(`❌ Failed: ${error.message || 'Unknown error'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const checkInterestStatus = async () => {
    if (!contract || !peer) return;
    setIsCheckingInterest(true);
    try {
      const hasExpressed = await (contract as any).hasExpressedInterest(peer);
      const isMutual = await (contract as any).isMutualInterest(peer);
      
      if (isMutual) {
        setInterestStatus('✅ Mutual interest confirmed! You can now compute the match.');
      } else if (hasExpressed) {
        setInterestStatus('⏳ You have expressed interest, but the peer has not yet. Please wait.');
      } else {
        setInterestStatus('❌ You have not expressed interest yet. Click "Express Interest" first.');
      }
    } catch (error: any) {
      console.error('Check interest status error:', error);
      setInterestStatus('Error checking status');
    } finally {
      setIsCheckingInterest(false);
    }
  };

  return (
    <div className="glass-card space-y-4">
      <div>
        <h2 className="section-title text-xl">Express Interest</h2>
        <p className="section-subtitle text-xs mb-4">Enter a peer address to express mutual matching interest.</p>
      </div>

      <div className="mb-4">
        <label className="block text-slate-100 text-sm font-medium mb-2">Peer Address</label>
        <input
          className="input"
          value={peer}
          onChange={e => {
            setPeer(e.target.value);
            setInterestStatus('');
          }}
          placeholder="0x..."
        />
      </div>
      
      {interestStatus && (
        <div className={`p-3 rounded-lg text-sm ${
          interestStatus.includes('✅') 
            ? 'bg-green-500/10 border border-green-500/20 text-green-300'
            : interestStatus.includes('⏳')
            ? 'bg-yellow-500/10 border border-yellow-500/20 text-yellow-300'
            : 'bg-red-500/10 border border-red-500/20 text-red-300'
        }`}>
          {interestStatus}
        </div>
      )}
      
      <div className="flex gap-3 flex-wrap">
        <button
          className="btn btn-secondary flex-1"
          onClick={requestMatch}
          disabled={!account || !contract || !peer || isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : 'Express Interest'}
        </button>
        <button
          className="btn btn-secondary flex-1"
          onClick={checkInterestStatus}
          disabled={!account || !contract || !peer || isCheckingInterest}
        >
          {isCheckingInterest ? 'Checking...' : 'Check Status'}
        </button>
      </div>
    </div>
  );
}

