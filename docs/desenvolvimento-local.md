# Desenvolvimento local — Fase 1

Esta fase prepara arquivos e validações. **Não autoriza iniciar o stack, executar SQL,
aplicar migrations, criar usuários nem dados.** Nenhum script desta fase inicia o
Supabase. Não executar `start`, `db reset`, `migration up`, `db push`, `login` ou `link`.

## Configuração preparada

- CLI externa às dependências da aplicação: `.tools/supabase/3.0.0/supabase`.
- Release e SHA-256 registrados em `config/local-tools.json`; instalação coordenada
  a partir do repositório oficial, sem instalador remoto executado em shell.
- Estado da CLI restrito a `.tools/supabase/state` via `SUPABASE_HOME`.
- Inspeções da CLI usam `SUPABASE_TELEMETRY_DISABLED=1` e `DO_NOT_TRACK=1`, sem
  modificar preferências globais. O launcher do Next define `NEXT_TELEMETRY_DISABLED=1`.
- Projeto local: `controle-estoque-jefferson-local`.
- Portas propostas: Next `3000`, API `54321`, PostgreSQL `54322`, shadow `54320`,
  Studio `54323`. Pooler, Realtime, Storage, SMTP, Functions e Analytics desabilitados.
- `db.migrations.enabled` e `db.seed.enabled` estão em `false`, sem arquivos SQL novos.
- Campos TOML conferidos no template/schema oficial da CLI **v3.0.0**, não em
  documentação de versão diferente. PostgreSQL 17 é a escolha local inicial; não
  foi consultada a versão do banco remoto.

O arquivo `.env.development.local` é privado (`0600`) e ignorado pelo Git. Foram
gerados três segredos locais distintos: JWT de acesso, JWT de refresh e
provisionamento. Nenhuma credencial da produção deve ser copiada para ele.

`SUPABASE_SERVICE_ROLE_KEY` permanece vazia. A chave real do stack local só será
obtida na próxima fase, após aprovação para iniciar os serviços. Não preencher
com valores de exemplo, chaves anon ou credenciais remotas. A validação do formato
não comprova a origem de uma chave: a procedência local precisa ser confirmada
quando o stack estiver autorizado. Os segredos JWT da aplicação não são os
segredos internos do Supabase.

## Comandos permitidos nesta fase

```sh
npm run local:check
npm run local:test
./node_modules/.bin/tsc --noEmit --incremental false
npm run lint
```

`local:check` não abre conexões com Supabase, PostgreSQL ou produção. Verifica o
arquivo privado, aliases herdados, integridade/versão da CLI, TOML e listeners
visíveis em `/proc/net/tcp*`. Essa consulta é momentânea, depende do namespace e
não reserva portas. O comando informa configuração **preparada**, com chave
**pendente**, e não afirma que os serviços estejam prontos.

```sh
npm run local:check -- --ready
npm run dev:local
```

Esses comandos recusam a configuração enquanto faltar a chave Supabase local.
O segundo está preparado para iniciar apenas o Next em `127.0.0.1:3000`, nunca o
stack. Não o executar para testes funcionais antes da aprovação da próxima fase.
O estado `--ready` valida configuração completa, não a conectividade do stack.

Os scripts exigem Node com suporte a TypeScript nativo (ambiente atual: Node 26)
e Python 3.11+ com `tomllib` para leitura TOML, sem instalar bibliotecas adicionais.
Node pode emitir `MODULE_TYPELESS_PACKAGE_JSON` ao detectar os scripts TypeScript
como módulos; isso não exige mudar o tipo do pacote da aplicação.

## Bloqueios de destino

- Desenvolvimento exige `APP_ENV=local`; um `APP_ENV=production` herdado não
  desativa o guard quando `NODE_ENV` não é `production`.
- Em produção, o perfil explícito `APP_ENV=local` também ativa o guard. Produção
  sem esse perfil preserva a configuração existente.
- A única origem Supabase permitida localmente é `http://127.0.0.1:54321`.
  O frontend usa `/api/*`, nunca service role no browser.
- Todos os aliases de URL/chave são verificados; conflitos, valores ausentes,
  chaves anon e chave pública de service role são rejeitados. Não existe fallback
  para `unconfigured.supabase.co` no perfil local.
- Cada chamada Supabase verifica o destino e usa `redirect: error`, sem seguir
  redirecionamento local para URL externa.
- O launcher rejeita variáveis protegidas herdadas em conflito e arquivos `.env`
  alternativos antes de compor o ambiente do Next; não depende só da prioridade
  dos arquivos do Next.
- Estado de projeto remoto vinculado e tokens de acesso remoto da CLI não são
  permitidos nos scripts locais. O modo experimental de stack é desabilitado
  para as inspeções da CLI.

Esses bloqueios protegem a fronteira Supabase; **não são firewall de saída geral**.
Bind em loopback também não garante ausência de tráfego externo. Não se deve
afirmar isolamento total antes de validar a rede e os bindings reais na fase 2.

## Pendências antes de iniciar qualquer banco

1. Concluir a compatibilidade da API/runtime Podman sem alterar AppArmor,
   permissões globais ou substituir o runtime. Se exigir essas mudanças, parar
   e solicitar aprovação. Compose legado não é motivo para reparo automático.
2. Obter nova aprovação explícita para criar/iniciar containers/rede/volumes e
   aplicar SQL exclusivamente local. O primeiro start também pode inicializar
   estruturas internas do Supabase, portanto não está coberto pela fase 1.
3. Definir bindings reais somente em loopback para API, banco e Studio; ainda não
   há rede/container iniciado e o TOML por si só não comprova esse isolamento.
4. Revisar uma baseline futura sem os `DROP TABLE` do SQL histórico. Auditar grants
   e RLS permissivas antes de expor o stack; não alterar políticas silenciosamente.
5. Obter a chave de servidor exclusivamente do stack local autorizado, sem
   imprimir ou versionar segredos; só então liberar o launcher.
6. Criar admin de teste pelo endpoint existente apenas com nova autorização,
   respeitando a exigência de tabela `usuarios` vazia.
7. Remover dependência externa de Google Fonts com alteração própria aprovada.
   O layout atual ainda usa `next/font/google`; não executar build nesta fase.
8. Validar no navegador login, restauração, refresh, logout, dashboard, produtos e
   localizações, além de persistência e respostas atrasadas. Não considerar a Task
   de autenticação encerrada apenas com testes simulados.
