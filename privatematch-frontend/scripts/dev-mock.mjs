import { execSync, spawn } from 'child_process';

function isNodeUp() {
  try {
    execSync('curl -s -X POST http://127.0.0.1:8545 -H "Content-Type: application/json" -d "{\\"jsonrpc\\":\\"2.0\\",\\"method\\":\\"eth_blockNumber\\",\\"params\\":[],\\"id\\":1}"', { stdio: 'ignore' });
    return true;
  } catch { return false; }
}

if (!isNodeUp()) {
  console.error('Hardhat node is not running at http://127.0.0.1:8545');
  process.exit(1);
}

execSync('node scripts/genabi.mjs', { stdio: 'inherit' });

const dev = spawn('npx', ['next', 'dev', '-p', '3000'], { stdio: 'inherit', shell: true, env: { ...process.env, NEXT_PUBLIC_CHAIN_ID: '31337' } });
dev.on('close', (code) => process.exit(code ?? 0));




