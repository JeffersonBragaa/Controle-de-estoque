import { readFileSync, lstatSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const validatorUrl = new URL('../../src/lib/localEnvironment.ts', import.meta.url);
const validator: typeof import('../../src/lib/localEnvironment') = await import(validatorUrl.href);

/** Lê somente o perfil local; não importa configurações de outros ambientes. */
export function readLocalConfiguration(allowPendingKey: boolean) {
  const filename = resolve(projectRoot, '.env.development.local');
  const info = lstatSync(filename);
  if (!info.isFile() || info.isSymbolicLink() || (info.mode & 0o777) !== 0o600) {
    throw new Error('.env.development.local precisa ser um arquivo regular privado (0600).');
  }
  const fileEnv = parseEnv(readFileSync(filename, 'utf8'));
  const protectedNames = new Set([
    ...Object.keys(fileEnv), ...validator.LOCAL_URL_VARIABLES,
    ...validator.LOCAL_SERVICE_KEY_VARIABLES, ...validator.LOCAL_ANON_KEY_VARIABLES,
    'NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY',
    'SUPABASE_ACCESS_TOKEN', 'SUPABASE_PROJECT_ID',
  ]);
  for (const name of protectedNames) {
    if (name === 'NODE_ENV') continue;
    const inherited = process.env[name];
    if (inherited && inherited !== fileEnv[name]) {
      throw new Error(`Variável herdada em conflito com o perfil local: ${name}.`);
    }
  }
  for (const other of ['.env', '.env.local', '.env.development']) {
    if (existsSync(resolve(projectRoot, other))) {
      throw new Error(`Outro arquivo de ambiente precisa de revisão antes da execução local: ${other}.`);
    }
  }
  const env = { ...fileEnv, APP_ENV: 'local', NODE_ENV: 'development', NEXT_TELEMETRY_DISABLED: '1' };
  // Validar também o valor declarado, antes de forçar o perfil do processo filho.
  if (fileEnv.APP_ENV !== 'local') throw new Error('O arquivo de desenvolvimento precisa declarar APP_ENV=local.');
  const config = validator.validateLocalEnvironment(env, { allowPendingKey });
  return { env, config, protectedNames };
}

export function checkLocalFiles() {
  for (const filename of ['supabase/.temp/project-ref', 'supabase/.temp/linked-project.json']) {
    if (existsSync(resolve(projectRoot, filename))) throw new Error('Estado de projeto Supabase remoto vinculado não é permitido no perfil local.');
  }
  const tool = JSON.parse(readFileSync(resolve(projectRoot, 'config/local-tools.json'), 'utf8'));
  const expectedPath = '.tools/supabase/3.0.0/supabase';
  if (tool.supabase.version !== '3.0.0' || tool.supabase.path !== expectedPath) {
    throw new Error('A versão/caminho da CLI local diverge da versão fixada.');
  }
  const binary = resolve(projectRoot, expectedPath);
  if (typeof tool.supabase.binarySha256 !== 'string' || !/^[a-f0-9]{64}$/.test(tool.supabase.binarySha256)) {
    throw new Error('Checksum do binário local ausente ou inválido.');
  }
  const digest = createHash('sha256').update(readFileSync(binary)).digest('hex');
  if (digest !== tool.supabase.binarySha256) throw new Error('Integridade da CLI local inválida.');
  const result = spawnSync(binary, ['--version'], {
    cwd: projectRoot, encoding: 'utf8', timeout: 15000,
    env: {
      ...process.env, SUPABASE_HOME: resolve(projectRoot, '.tools/supabase/state'),
      SUPABASE_EXPERIMENTAL_STACK: '0', SUPABASE_TELEMETRY_DISABLED: '1', DO_NOT_TRACK: '1',
    },
  });
  if (result.status !== 0 || result.stdout.trim() !== '3.0.0') {
    throw new Error('A CLI fixada não está instalada ou não respondeu com a versão esperada.');
  }
  // TOML é lido pela biblioteca padrão do Python 3.11+, sem instalar parser.
  const toml = spawnSync('python3', ['-c', [
    'import tomllib,sys',
    'with open(sys.argv[1],"rb") as f: c=tomllib.load(f)',
    'assert c["project_id"] == "controle-estoque-jefferson-local"',
    'assert c["api"]["port"] == 54321',
    'assert c["db"]["port"] == 54322 and c["db"]["shadow_port"] == 54320',
    'assert c["db"]["migrations"]["enabled"] is False',
    'assert c["db"]["migrations"]["schema_paths"] == []',
    'assert c["db"]["seed"]["enabled"] is False',
    'assert c["db"]["seed"]["sql_paths"] == []',
    'assert c["studio"]["port"] == 54323 and c["studio"]["api_url"] == "http://127.0.0.1:54321"',
    'assert c["auth"]["site_url"] == "http://127.0.0.1:3000" and c["auth"]["additional_redirect_urls"] == []',
    'assert all(c[n]["enabled"] is False for n in ["realtime","storage","local_smtp","edge_runtime","analytics"])',
  ].join('\n'), resolve(projectRoot, 'supabase/config.toml')], { encoding: 'utf8', timeout: 5000 });
  if (toml.status !== 0) throw new Error('supabase/config.toml inválido ou Python com tomllib indisponível.');
}

export function inspectPorts() {
  const listening = new Set<number>();
  for (const filename of ['/proc/net/tcp', '/proc/net/tcp6']) {
    if (!existsSync(filename)) continue;
    for (const line of readFileSync(filename, 'utf8').trim().split('\n').slice(1)) {
      const fields = line.trim().split(/\s+/);
      if (fields[3] === '0A') listening.add(parseInt(fields[1].split(':')[1], 16));
    }
  }
  const ports = [3000, 54320, 54321, 54322, 54323];
  for (const port of ports) console.log(`Porta ${port}: ${listening.has(port) ? 'ocupada' : 'sem listener visível'}.`);
  if (ports.some((port) => listening.has(port))) throw new Error('Há conflito nas portas locais propostas.');
  console.log('A consulta reflete o namespace atual e não reserva portas nem comprova bindings futuros.');
}

export function reportFailure(error: unknown) {
  console.error(error instanceof Error ? error.message : 'Falha na verificação local.');
  process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { config } = readLocalConfiguration(!process.argv.includes('--ready'));
    checkLocalFiles();
    inspectPorts();
    console.log('Configuração estrutural preparada; nenhum serviço foi iniciado ou consultado.');
    console.log(config.keyPending ? 'PENDENTE: chave Supabase local; execução da aplicação permanece bloqueada.' : 'Chave configurada; procedência e funcionamento ainda precisam de validação na fase autorizada.');
  } catch (error) { reportFailure(error); }
}
