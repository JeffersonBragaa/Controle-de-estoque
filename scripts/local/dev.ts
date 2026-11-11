import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const checkUrl = new URL('./check.ts', import.meta.url);
const { readLocalConfiguration, checkLocalFiles, projectRoot, reportFailure }: typeof import('./check') = await import(checkUrl.href);

try {
  const { env, protectedNames } = readLocalConfiguration(false);
  checkLocalFiles();
  const childEnv = { ...process.env };
  for (const name of protectedNames) delete childEnv[name];
  Object.assign(childEnv, env);
  const child = spawn(process.execPath, [resolve(projectRoot, 'node_modules/next/dist/bin/next'), 'dev', '--hostname', '127.0.0.1', '--port', '3000'], {
    cwd: projectRoot, env: childEnv, stdio: 'inherit',
  });
  child.on('error', () => reportFailure(new Error('Não foi possível iniciar o Next local.')));
  child.on('exit', (code) => { process.exitCode = code ?? 1; });
} catch (error) { reportFailure(error); }
