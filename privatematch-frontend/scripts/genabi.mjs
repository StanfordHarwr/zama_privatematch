import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

const CONTRACT_NAME = 'PrivateMatch';
const rel = '../fhevm-hardhat-template';
const outdir = path.resolve('./abi');
if (!fs.existsSync(outdir)) fs.mkdirSync(outdir, { recursive: true });

const dir = path.resolve(rel);
const deploymentsDir = path.join(dir, 'deployments');

function isHardhatNodeRunning() {
  try {
    execSync('curl -s -X POST http://127.0.0.1:8545 -H "Content-Type: application/json" -d "{\"jsonrpc\":\"2.0\",\"method\":\"eth_blockNumber\",\"params\":[],\"id\":1}"', {
      stdio: 'ignore',
    });
    return true;
  } catch {
    return false;
  }
}

function autoDeployLocal() {
  if (process.platform === 'win32') return;
  try {
    execSync('npx hardhat deploy --network localhost', { cwd: dir, stdio: 'inherit' });
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}

function readDeployment(chainName, chainId, optional) {
  const chainDir = path.join(deploymentsDir, chainName);
  if (!fs.existsSync(chainDir)) {
    if (chainId === 31337 && isHardhatNodeRunning()) autoDeployLocal();
  }
  if (!fs.existsSync(chainDir)) {
    if (!optional) {
      console.error(`Missing deployments for ${chainName}. 需运行生成: npx hardhat deploy --network ${chainName}`);
      process.exit(1);
    }
    return undefined;
  }
  const fp = path.join(chainDir, `${CONTRACT_NAME}.json`);
  const obj = JSON.parse(fs.readFileSync(fp, 'utf-8'));
  obj.chainId = chainId;
  return obj;
}

const localhost = readDeployment('localhost', 31337, false);
let sepolia = readDeployment('sepolia', 11155111, true);
if (!sepolia) {
  sepolia = { abi: localhost.abi, address: '0x0000000000000000000000000000000000000000' };
}

if (JSON.stringify(localhost.abi) !== JSON.stringify(sepolia.abi)) {
  console.error('ABIs differ across networks. 需运行生成: redeploy to normalize.');
  process.exit(1);
}

const abiTs = `export const ${CONTRACT_NAME}ABI = ${JSON.stringify({ abi: localhost.abi }, null, 2)} as const;\n`;
const addressesTs = `export const ${CONTRACT_NAME}Addresses = {\n  "11155111": { address: "${sepolia.address}", chainId: 11155111, chainName: "sepolia" },\n  "31337": { address: "${localhost.address}", chainId: 31337, chainName: "hardhat" },\n};\n`;

fs.writeFileSync(path.join(outdir, `${CONTRACT_NAME}ABI.ts`), abiTs, 'utf-8');
fs.writeFileSync(path.join(outdir, `${CONTRACT_NAME}Addresses.ts`), addressesTs, 'utf-8');
console.log('Generated abi/ files.');




