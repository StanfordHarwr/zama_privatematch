// WARNING: Always use dynamic import to avoid including mock-utils in production bundle

import { JsonRpcProvider, Contract } from "ethers";
import { MockFhevmInstance } from "@fhevm/mock-utils";

export async function createMockInstance(parameters: {
  rpcUrl: string;
  chainId: number;
  metadata: {
    ACLAddress: `0x${string}`;
    InputVerifierAddress: `0x${string}`;
    KMSVerifierAddress: `0x${string}`;
  };
}) {
  const provider = new JsonRpcProvider(parameters.rpcUrl);
  
  // Query InputVerifier contract's EIP712 domain for correct verifyingContract address
  const inputVerifierContract = new Contract(
    parameters.metadata.InputVerifierAddress,
    ["function eip712Domain() external view returns (bytes1, string, string, uint256, address, bytes32, uint256[])"],
    provider
  );
  
  let verifyingContractAddressInputVerification = parameters.metadata.InputVerifierAddress;
  let gatewayChainId = parameters.chainId;
  
  try {
    const domain = await inputVerifierContract.eip712Domain();
    verifyingContractAddressInputVerification = domain[4]; // index 4 is verifyingContract
    gatewayChainId = Number(domain[3]); // index 3 is chainId
    console.log('[createMockInstance] InputVerifier EIP712 domain:', {
      chainId: gatewayChainId,
      verifyingContract: verifyingContractAddressInputVerification
    });
  } catch (e) {
    console.warn('[createMockInstance] Failed to query InputVerifier EIP712 domain, using defaults:', e);
  }
  
  // v0.3.0 API: create() requires 4th parameter 'properties'
  const instance = await MockFhevmInstance.create(
    provider,
    provider,
    {
      aclContractAddress: parameters.metadata.ACLAddress,
      chainId: parameters.chainId,
      gatewayChainId,
      inputVerifierContractAddress: parameters.metadata.InputVerifierAddress,
      kmsContractAddress: parameters.metadata.KMSVerifierAddress,
      verifyingContractAddressDecryption: "0x5ffdaAB0373E62E2ea2944776209aEf29E631A64",
      verifyingContractAddressInputVerification,
    },
    {
      // 4th parameter: properties (required in v0.3.0)
      inputVerifierProperties: {},
      kmsVerifierProperties: {},
    }
  );
  
  console.log('[createMockInstance] ✅ Mock FHEVM instance created successfully');
  return instance as any; // Type cast for compatibility
}


