import assert from 'node:assert/strict';
import { test } from 'node:test';

const moduleUrl = new URL('../../src/lib/localEnvironment.ts', import.meta.url);
const local: typeof import('../../src/lib/localEnvironment') = await import(moduleUrl.href);

function environment(): Record<string, string> {
  return {
    APP_ENV: 'local', NODE_ENV: 'development',
    SUPABASE_URL: local.LOCAL_SUPABASE_ORIGIN,
    SUPABASE_SERVICE_ROLE_KEY: `sb_secret_${'testonly'.repeat(5)}`,
    NEXT_PUBLIC_APP_URL: local.LOCAL_APP_ORIGIN,
    JWT_SECRET: 'access-test-only-'.repeat(4),
    JWT_REFRESH_SECRET: 'refresh-test-only-'.repeat(4),
    ADMIN_PROVISION_SECRET: 'provision-test-only-'.repeat(4),
  };
}

test('configuração local completa e preparação sem chave são estados distintos', () => {
  assert.equal(local.validateLocalEnvironment(environment()).keyPending, false);
  const env = environment();
  delete env.SUPABASE_SERVICE_ROLE_KEY;
  assert.equal(local.validateLocalEnvironment(env, { allowPendingKey: true }).keyPending, true);
  assert.throws(() => local.validateLocalEnvironment(env), /pendente/);
});

test('perfil herdado não desativa proteção de desenvolvimento', () => {
  assert.equal(local.requiresLocalEnvironment({ NODE_ENV: 'development', APP_ENV: 'production' }), true);
  assert.equal(local.requiresLocalEnvironment({ NODE_ENV: 'production', APP_ENV: 'local' }), true);
  assert.equal(local.requiresLocalEnvironment({ NODE_ENV: 'production' }), false);
  assert.throws(() => local.validateLocalEnvironment({ ...environment(), APP_ENV: 'production' }));
});

test('URLs remotas, aliases, credenciais e partes inesperadas são recusados', () => {
  for (const url of ['https://example.invalid', 'http://localhost:54321', 'http://127.0.0.1:54322', 'https://127.0.0.1:54321', 'http://user:password@127.0.0.1:54321', 'http://127.0.0.1:54321/rest/v1', 'http://127.0.0.1:54321?x=1', 'http://127.0.0.1:54321#x']) {
    assert.throws(() => local.validateLocalEnvironment({ ...environment(), SUPABASE_URL: url }));
  }
  assert.throws(() => local.validateLocalEnvironment({ ...environment(), NEXT_PUBLIC_SUPABASE_URL: 'https://example.invalid' }));
  const env = environment(); delete env.SUPABASE_URL;
  assert.throws(() => local.validateLocalEnvironment(env));
});

test('chaves conflitantes, anon/públicas, inválidas e segredos iguais são recusados', () => {
  const env = environment();
  for (const name of local.LOCAL_ANON_KEY_VARIABLES) assert.throws(() => local.validateLocalEnvironment({ ...env, [name]: 'not-allowed' }));
  assert.throws(() => local.validateLocalEnvironment({ ...env, NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: 'not-allowed' }));
  assert.throws(() => local.validateLocalEnvironment({ ...env, SUPABASE_SECRET_KEY: `sb_secret_${'different'.repeat(4)}` }));
  assert.throws(() => local.validateLocalEnvironment({ ...env, SUPABASE_SERVICE_ROLE_KEY: 'invalid-key' }));
  assert.throws(() => local.validateLocalEnvironment({ ...env, JWT_REFRESH_SECRET: env.JWT_SECRET }));
  assert.throws(() => local.validateLocalEnvironment({ ...env, JWT_ACCESS_EXPIRY: '15seconds' }));
});

test('fetch recusa destinos externos antes do transporte e força redirect error', async () => {
  let calls = 0;
  const transport: typeof fetch = async (_input, init) => {
    calls += 1;
    assert.equal(init?.redirect, 'error');
    return new Response(null, { status: 204 });
  };
  const guarded = local.createLocalFetch(transport);
  for (const input of ['https://example.invalid/rest/v1/usuarios', new Request('https://example.invalid')]) {
    await assert.rejects(guarded(input));
  }
  assert.equal(calls, 0);
  await guarded(`${local.LOCAL_SUPABASE_ORIGIN}/rest/v1/usuarios?select=id`, { redirect: 'follow' });
  await guarded(new Request(`${local.LOCAL_SUPABASE_ORIGIN}/rest/v1/produtos`));
  assert.equal(calls, 2);
});
