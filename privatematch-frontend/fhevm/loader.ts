import { SDK_CDN_URL, SDK_LOCAL_URL } from './constants';

async function checkIfHardhatNode(rpcUrl: string): Promise<boolean> {
  try {
    const response = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'web3_clientVersion',
        params: [],
        id: 1,
      }),
    });
    const data = await response.json();
    return typeof data.result === 'string' && data.result.toLowerCase().includes('hardhat');
  } catch {
    return false;
  }
}

async function getFhevmRelayerMetadata(rpcUrl: string): Promise<any> {
  try {
    const response = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'fhevm_relayer_metadata',
        params: [],
        id: 1,
      }),
    });
    const data = await response.json();
    console.log('[getFhevmRelayerMetadata] FHEVM metadata:', data.result);
    return data.result;
  } catch {
    return null;
  }
}

/**
 * Load Relayer SDK script dynamically (UMD format for v0.3.0-5)
 */
async function loadRelayerSDKScript(): Promise<any> {
  if (typeof window === 'undefined') return undefined;
  
  const w = window as any;
  if (w.relayerSDK) {
    console.log('[loadRelayerSDKScript] SDK already loaded');
    return w.relayerSDK;
  }

  // Try loading from local backup first, then CDN
  const urls = [SDK_LOCAL_URL, SDK_CDN_URL];
  
  for (const url of urls) {
    try {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = url;
        script.type = 'text/javascript'; // UMD format, not ES module
        script.onload = () => {
          console.log(`[loadRelayerSDKScript] Successfully loaded from ${url}`);
          resolve();
        };
        script.onerror = () => reject(new Error(`Failed to load ${url}`));
        document.head.appendChild(script);
      });
      
      if (w.relayerSDK) {
        return w.relayerSDK;
      }
    } catch (e) {
      console.warn(`[loadRelayerSDKScript] Failed to load from ${url}:`, e);
    }
  }
  
  return undefined;
}

export async function loadFhevmInstance(chainId: number, rpcUrl?: string, account?: string): Promise<any | undefined> {
  if (typeof window === 'undefined') return undefined;

  // Mock mode: chainId 31337 + Hardhat node with fhevm_relayer_metadata
  if (chainId === 31337) {
    const hardhatRpc = rpcUrl || 'http://localhost:8545';
    const isHardhat = await checkIfHardhatNode(hardhatRpc);
    if (isHardhat) {
      const metadata = await getFhevmRelayerMetadata(hardhatRpc);
      if (metadata && metadata.ACLAddress && metadata.InputVerifierAddress) {
        try {
          console.log('[loadFhevmInstance] Creating Mock FHEVM instance...');
          const mockModule = await import('./mock');
          const mockInstance = await mockModule.createMockInstance({
            rpcUrl: hardhatRpc,
            chainId: 31337,
            metadata,
          });
          return mockInstance;
        } catch (e) {
          console.warn('[loadFhevmInstance] Failed to create mock instance:', e);
        }
      }
    }
  }

  // Real Relayer SDK mode
  console.log('[loadFhevmInstance] Loading real Relayer SDK...');
  const sdk = await loadRelayerSDKScript();
  return sdk;
}

export async function loadRelayerSDK(): Promise<any | undefined> {
  return loadRelayerSDKScript();
}

export async function loadMockUtils(): Promise<any | undefined> {
  try {
    const mod = await import('@fhevm/mock-utils');
    return mod;
  } catch {
    return undefined;
  }
}


