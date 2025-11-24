// Simplified decryption helper for PrivateMatch
// Based on FhevmDecryptionSignature pattern from reference project

import type { FhevmInstance } from './fhevmTypes';

export interface DecryptSignature {
  privateKey: string;
  publicKey: string;
  signature: string;
  contractAddresses: string[];
  userAddress: string;
  startTimestamp: number;
  durationDays: number;
}

// Simplified signature generation for Mock mode
// For production, should use proper EIP-712 signing like FhevmDecryptionSignature
// Note: This function always generates a fresh signature (no caching) to ensure user consent for each decryption
export async function createDecryptSignature(
  instance: FhevmInstance,
  contractAddresses: string[],
  signer: any, // ethers.Signer
  storage?: Storage // Not used, kept for interface compatibility
): Promise<DecryptSignature | null> {
  try {
    const userAddress = await signer.getAddress();
    const timestamp = Math.floor(Date.now() / 1000);
    const durationDays = 1;

    // Generate new keypair from instance (fresh for each decryption)
    const { publicKey, privateKey } = instance.generateKeypair();

    // Create EIP-712 signature
    const eip712 = instance.createEIP712(
      publicKey,
      contractAddresses,
      timestamp,
      durationDays
    );

    // Sign with MetaMask/signer (user will be prompted each time)
    const signature = await signer.signTypedData(
      eip712.domain,
      { UserDecryptRequestVerification: eip712.types.UserDecryptRequestVerification },
      eip712.message
    );

    const decryptSig: DecryptSignature = {
      privateKey,
      publicKey,
      signature,
      contractAddresses,
      userAddress,
      startTimestamp: timestamp,
      durationDays,
    };

    // No caching - return fresh signature
    return decryptSig;
  } catch (error) {
    console.error('Failed to create decrypt signature:', error);
    return null;
  }
}

