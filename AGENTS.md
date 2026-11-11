# Instruções do projeto para o Codex

## Antes de uma Task

- Consulte o AI Memory deste projeto e trate-o como contexto histórico; confirme decisões e estado atual nas fontes abaixo.
- Leia a Task vigente em `task/` por completo e as convenções relevantes antes de propor ou implementar mudanças.
- Fontes de verdade: `task/*.md` define escopo e aceite; `ROADMAP.md` define a sequência das Tasks; `CONVENTIONS.md` define convenções; `roteiro.md` registra contexto, histórico e estado, que deve ser conferido contra o código.
- Se essas fontes divergirem, registre a divergência e resolva-a antes de ampliar o escopo.

## Perfis, subagentes e coordenação

Os Markdown em `agents/` continuam sendo as fontes completas de responsabilidade e limites. Os subagentes executáveis do projeto estão em `.codex/agents/` e devem ler seu perfil Markdown correspondente antes de atuar:

- `arquiteto` → `agents/arquiteto.md`: planeja arquitetura, dependências e riscos; não implementa.
- `backend` → `agents/backend.md`: atua somente no escopo de backend da Task.
- `frontend` → `agents/frontend.md`: atua somente no escopo de frontend e não altera backend.
- `qa` → `agents/qa.md`: revisa e valida; não implementa funcionalidades.

Os perfis Markdown são instruções de referência; os arquivos TOML em `.codex/agents/` registram subagentes reais reconhecidos pelo Codex. O Codex principal é o coordenador: consulta AI Memory e a Task no início, seleciona automaticamente o perfil pelo escopo, centraliza decisões/handoffs e não delega tarefas pequenas e autocontidas. Use Arquiteto para planejamento relevante; Backend e Frontend apenas em suas áreas; QA após implementação para revisão/validação. Não paralelize trabalho dependente ou com arquivos conflitantes. Limite: dois subagentes simultâneos; prefira um agente por vez quando houver um único fluxo.

Fluxo: **planejamento → implementação → QA → handoff**. A delegação não amplia autorização: preserve a aprovação humana para mudanças relevantes ou fora do escopo aprovado. Subagentes herdam as permissões da sessão principal.

## Limites

- Faça somente alterações incluídas no escopo aprovado da Task. Não antecipe Tasks futuras nem amplie requisitos por inferência.
- Preserve a arquitetura e os documentos existentes. Alterações fora do escopo exigem autorização do usuário.
- Registre no handoff o que foi alterado, como foi validado e o que continua pendente, distinguindo fatos verificados de documentação e inferências.
