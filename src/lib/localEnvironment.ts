/** Configuração local compartilhada pelo servidor e pelos comandos de preparação. */
export type LocalEnvironment = Record<string, string | undefined>;

export const LOCAL_SUPABASE_ORIGIN = 'http://127.0.0.1:54321';
export const LOCAL_APP_ORIGIN = 'http://127.0.0.1:3000';
export const LOCAL_URL_VARIABLES = ['SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_URL'] as const;
export const LOCAL_SERVICE_KEY_VARIABLES = [
  'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_SERVICE_KEY', 'SUPABASE_SECRET_KEY',
] as const;
export const LOCAL_ANON_KEY_VARIABLES = ['SUPABASE_ANON_KEY', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'] as const;
export const LOCAL_SECRET_VARIABLES = ['JWT_SECRET', 'JWT_REFRESH_SECRET', 'ADMIN_PROVISION_SECRET'] as const;

export function requiresLocalEnvironment(env: LocalEnvironment): boolean {
  return env.NODE_ENV !== 'production' || env.APP_ENV === 'local';
}

function invalid(variable: string, reason: string): never {
  throw new Error(`Configuração local inválida: ${variable} ${reason}.`);
}

export function validateLocalUrl(value: string, origin = LOCAL_SUPABASE_ORIGIN): URL {
  let parsed: URL;
  try { parsed = new URL(value); }
  catch { return invalid('URL', 'não é uma URL válida'); }
  if (parsed.origin !== origin || parsed.username || parsed.password || parsed.search || parsed.hash || parsed.pathname !== '/') {
    invalid('URL', 'deve apontar exclusivamente para a origem local permitida');
  }
  return parsed;
}

function readValue(env: LocalEnvironment, name: string): string | undefined {
  const value = env[name];
  if (value === undefined || value === '') return undefined;
  if (value.trim() !== value) invalid(name, 'contém espaços externos');
  return value;
}

export function validateLocalEnvironment(env: LocalEnvironment, options: { allowPendingKey?: boolean } = {}) {
  if (env.APP_ENV !== 'local') invalid('APP_ENV', 'deve ser local');
  const urls = LOCAL_URL_VARIABLES.map((name) => ({ name, value: readValue(env, name) })).filter((item) => item.value);
  if (!urls.length) invalid('SUPABASE_URL', 'está ausente');
  urls.forEach(({ name, value }) => {
    try { validateLocalUrl(value!); }
    catch { invalid(name, 'não corresponde à origem local permitida'); }
  });
  // Chaves públicas/anon não são necessárias: o browser consome somente /api/*.
  for (const name of [...LOCAL_ANON_KEY_VARIABLES, 'NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY']) {
    if (readValue(env, name)) invalid(name, 'não é permitida no perfil local do servidor');
  }
  const keys = LOCAL_SERVICE_KEY_VARIABLES.map((name) => ({ name, value: readValue(env, name) })).filter((item) => item.value);
  if (new Set(keys.map(({ value }) => value)).size > 1) invalid('aliases de chave Supabase', 'estão em conflito');
  const key = keys[0]?.value;
  if (!key && !options.allowPendingKey) invalid('SUPABASE_SERVICE_ROLE_KEY', 'está pendente até o stack local ser autorizado');
  if (key) {
    let serviceRoleJwt = false;
    try {
      const parts = key.split('.');
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      serviceRoleJwt = parts.length === 3 && payload.role === 'service_role';
    } catch { /* Uma secret key moderna não é um JWT. */ }
    if (!serviceRoleJwt && !/^sb_secret_[A-Za-z0-9_-]{20,}$/.test(key)) {
      invalid('chave Supabase', 'não possui formato de chave de servidor');
    }
  }
  for (const name of LOCAL_SECRET_VARIABLES) {
    const value = readValue(env, name);
    if (!value || value.length < 32) invalid(name, 'precisa de um segredo local de pelo menos 32 caracteres');
  }
  if (new Set(LOCAL_SECRET_VARIABLES.map((name) => env[name])).size !== LOCAL_SECRET_VARIABLES.length) {
    invalid('segredos da aplicação', 'devem ser distintos');
  }
  const appUrl = readValue(env, 'NEXT_PUBLIC_APP_URL');
  if (!appUrl) invalid('NEXT_PUBLIC_APP_URL', 'está ausente');
  try { validateLocalUrl(appUrl, LOCAL_APP_ORIGIN); }
  catch { invalid('NEXT_PUBLIC_APP_URL', 'não corresponde à origem local da aplicação'); }
  for (const name of ['JWT_ACCESS_EXPIRY', 'JWT_REFRESH_EXPIRY']) {
    const value = readValue(env, name);
    if (value && (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) <= 0)) {
      invalid(name, 'deve ser um número inteiro positivo de minutos');
    }
  }
  return { url: LOCAL_SUPABASE_ORIGIN, key, keyPending: !key };
}

/** Não segue redirects e verifica cada URL antes de chamar o transporte real. */
export function createLocalFetch(transport: typeof fetch = fetch): typeof fetch {
  return async (input, init) => {
    const raw = input instanceof Request ? input.url : input.toString();
    let url: URL;
    try { url = new URL(raw); }
    catch { return invalid('destino da requisição', 'não é uma URL válida'); }
    if (url.origin !== LOCAL_SUPABASE_ORIGIN || url.username || url.password) {
      invalid('destino da requisição', 'não pertence ao Supabase local');
    }
    return transport(input, { ...init, redirect: 'error' });
  };
}
