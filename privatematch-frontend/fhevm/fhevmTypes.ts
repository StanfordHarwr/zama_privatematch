// Types for FHEVM instance (compatible with both Mock and Real Relayer)
// Re-export from SDK or define minimal interface

export interface FhevmInstance {
  generateKeypair(): { publicKey: string; privateKey: string };
  createEIP712(
    publicKey: string,
    contractAddresses: string[],
    startTimestamp: number,
    durationDays: number
  ): EIP712Type;
  userDecrypt(
    handles: Array<{ handle: string; contractAddress: string }>,
    privateKey: string,
    publicKey: string,
    signature: string,
    contractAddresses: string[],
    userAddress: string,
    startTimestamp: number,
    durationDays: number
  ): Promise<UserDecryptResults>;
  createEncryptedInput(contractAddress: string, userAddress: string): any;
}

export interface EIP712Type {
  domain: {
    chainId: number;
    name: string;
    verifyingContract: string;
    version: string;
  };
  message: any;
  primaryType: string;
  types: {
    [key: string]: Array<{ name: string; type: string }>;
  };
}

// v0.3.0 renamed DecryptedResults to UserDecryptResults
export type UserDecryptResults = Record<string, boolean | number | bigint | string>;

// Backward compatibility alias
export type DecryptedResults = UserDecryptResults;


