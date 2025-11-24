import { execSync, spawn } from 'child_process';

execSync('node scripts/genabi.mjs', { stdio: 'inherit' });

const dev = spawn('npx', ['next', 'dev', '-p', '3000'], { stdio: 'inherit', shell: true });
dev.on('close', (code) => process.exit(code ?? 0));




