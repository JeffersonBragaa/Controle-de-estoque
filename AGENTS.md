# Instruções do projeto para o Codex

## Antes de uma Task

- Consulte o AI Memory deste projeto e trate-o como contexto histórico; confirme decisões e estado atual nas fontes abaixo.
- Leia a Task vigente em `task/` por completo e as convenções relevantes antes de propor ou implementar mudanças.
- Fontes de verdade: `task/*.md` define escopo e aceite; `ROADMAP.md` define a sequência das Tasks; `CONVENTIONS.md` define convenções; `roteiro.md` registra contexto, histórico e estado, que deve ser conferido contra o código.
- Se essas fontes divergirem, registre a divergência e resolva-a antes de ampliar o escopo.

## Perfis e fluxo

Use os arquivos em `agents/` como perfis de instrução:

- `agents/arquiteto.md`: planeja, analisa arquitetura e riscos; não implementa.
- `agents/backend.md`: implementa o escopo de backend da Task.
- `agents/frontend.md`: implementa o escopo de frontend e não altera o backend.
- `agents/qa.md`: revisa e valida; não implementa funcionalidades.

Esses Markdown são referências para orientar o trabalho do Codex; não são subagentes independentes nem configuram sua execução. Fluxo: **planejamento → implementação → QA → handoff**. O Codex coordena as etapas e explicita dependências entre perfis.

## Limites

- Faça somente alterações incluídas no escopo aprovado da Task. Não antecipe Tasks futuras nem amplie requisitos por inferência.
- Preserve a arquitetura e os documentos existentes. Alterações fora do escopo exigem autorização do usuário.
- Registre no handoff o que foi alterado, como foi validado e o que continua pendente, distinguindo fatos verificados de documentação e inferências.
