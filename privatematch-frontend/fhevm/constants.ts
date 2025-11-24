// FHEVM Relayer SDK CDN configuration for v0.3.0-5

export const SDK_CDN_URL =
  "https://cdn.zama.org/relayer-sdk-js/0.3.0-5/relayer-sdk-js.umd.cjs";

export const SDK_LOCAL_URL = "/relayer-sdk-js.umd.cjs";

// WASM files required by Relayer SDK
export const WASM_FILES = [
  "tfhe_bg.wasm",
  "kms_lib_bg.wasm"
] as const;


