# PrivateMatch - FHEVM Encrypted Matching Platform

A fully homomorphic encryption (FHE) based anonymous matching system built on FHEVM. Users can submit encrypted profiles and preferences, and the system computes matches in encrypted form without exposing any user privacy.

## Features

- **Encrypted Profile Submission**: Users submit age, preferences, and interests in encrypted form
- **Encrypted Matching Algorithm**: Similarity matching computed entirely on encrypted data
- **Selective Revelation**: Only successful matches are revealed; unmatched information remains encrypted
- **Wallet Integration**: MetaMask support with automatic reconnection
- **Match History**: Track and decrypt match results
- **Static Export**: Fully static Next.js application deployable anywhere

## Project Structure

```
zama_privatematch/
├── fhevm-hardhat-template/    # Smart contracts and Hardhat configuration
│   ├── contracts/             # Solidity contracts (PrivateMatch.sol)
│   ├── deploy/                # Deployment scripts
│   ├── test/                  # Contract tests
│   └── tasks/                 # Hardhat custom tasks
│
└── privatematch-frontend/      # Next.js frontend application
    ├── app/                   # Next.js app router pages
    ├── components/            # React components
    ├── fhevm/                 # FHEVM integration (loader, mock, decrypt)
    ├── abi/                   # Auto-generated contract ABIs and addresses
    └── scripts/               # Build and dev scripts
```

## Technology Stack

- **Smart Contracts**: Solidity 0.8.27 with FHEVM v0.9.1
- **Frontend**: Next.js 14.2.15 (static export)
- **Encryption**: FHEVM (Fully Homomorphic Encryption Virtual Machine)
- **Relayer SDK**: @zama-fhe/relayer-sdk v0.3.0-5
- **Mock Utils**: @fhevm/mock-utils v0.3.0-1 (for local development)
- **Hardhat Plugin**: @fhevm/hardhat-plugin v0.3.0-1
- **Styling**: Tailwind CSS with Glassmorphism theme
- **Wallet**: MetaMask/EIP-6963 support

## Quick Start

### Prerequisites

- Node.js 20+
- npm or yarn
- MetaMask browser extension
- Hardhat node (for local development) or Sepolia testnet access

### Contract Setup

1. **Install dependencies**:
   ```bash
   cd fhevm-hardhat-template
   npm install
   ```

2. **Set up environment variables** (using Hardhat vars):
   ```bash
   npx hardhat vars set MNEMONIC
   npx hardhat vars set INFURA_API_KEY
   ```

3. **Compile contracts**:
   ```bash
   npx hardhat compile
   ```

4. **Run tests**:
   ```bash
   npx hardhat test
   ```

5. **Deploy to local network**:
   ```bash
   npx hardhat node
   # In another terminal:
   npx hardhat deploy --network localhost
   ```

6. **Deploy to Sepolia**:
   ```bash
   npx hardhat deploy --network sepolia
   ```

### Frontend Setup

1. **Install dependencies**:
   ```bash
   cd privatematch-frontend
   npm install
   ```

2. **Generate ABI files**:
   ```bash
   npm run genabi
   ```

3. **Run in mock mode** (requires local Hardhat node):
   ```bash
   npm run dev:mock
   ```

4. **Run in real mode** (requires Relayer SDK):
   ```bash
   npm run dev
   ```

5. **Build for production**:
   ```bash
   npm run build
   ```

6. **Check static export compliance**:
   ```bash
   npm run check:static
   ```

## Deployment

### Contract Deployment

- **Local**: `npx hardhat deploy --network localhost`
- **Sepolia**: `npx hardhat deploy --network sepolia`

Contract addresses are automatically generated in `privatematch-frontend/abi/PrivateMatchAddresses.ts`.

### Frontend Deployment

The frontend is configured for static export and can be deployed to:
- **Vercel**: Already configured with `vercel.json`
- **Any static host**: Build output in `out/` directory

**Live Demo**: https://privatematch-frontend.vercel.app

## Usage Flow

1. **Connect Wallet**: Connect MetaMask to the application
2. **Register Profile**: Submit encrypted profile (age, preferences, interests)
3. **Express Interest**: Indicate interest in another user's address
4. **Compute Match**: System computes encrypted match if mutual interest exists
5. **Decrypt Result**: User signs EIP-712 message to decrypt match result
6. **View History**: Browse match history and decrypt past results

## FHEVM Application Points

- **Encrypted Storage**: All user preferences stored as `euint32`, `euint256`, `ebool`
- **Encrypted Computation**: Matching algorithm uses `FHE.ge`, `FHE.le`, `FHE.and`, `FHE.ne`
- **Selective Revelation**: Only successful matches are decrypted via `FHE.allow` and `userDecrypt`
- **External Handles**: Uses `FHE.fromExternal` for encrypted data submission

## Security Features

- **EIP-712 Signatures**: All decryption requests require user signature
- **No Caching**: Each decryption requires fresh signature (no cached signatures)
- **Wallet Persistence**: Silent reconnection using `eth_accounts` only
- **Event Listeners**: Real-time wallet state updates

## Development

### Contract Development

- Contracts: `fhevm-hardhat-template/contracts/`
- Tests: `fhevm-hardhat-template/test/`
- Deploy: `fhevm-hardhat-template/deploy/`

### Frontend Development

- Pages: `privatematch-frontend/app/`
- Components: `privatematch-frontend/components/`
- FHEVM Integration: `privatematch-frontend/fhevm/`

### Key Scripts

- `npm run genabi`: Generate ABI and address files from deployments
- `npm run check:static`: Verify static export compliance
- `npm run dev:mock`: Development with Mock FHEVM
- `npm run dev`: Development with real Relayer SDK

## License

See LICENSE files in respective directories.

## Acknowledgments

Built with [FHEVM](https://docs.zama.ai/fhevm) by Zama.

