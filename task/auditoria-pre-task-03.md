# AUDITORIA GERAL DO PROJETO — CHECKPOINT ANTES DA TASK 03

## CONTEXTO

Estamos desenvolvendo o projeto **Controle de Estoque**.

As Tasks anteriores já foram implementadas e, antes de iniciar a Task 03, queremos realizar uma auditoria minuciosa do estado atual do projeto.

A Task 02, referente à camada de autenticação/segurança, já está funcionando em produção na Vercel.

O problema anterior de login do administrador foi resolvido após o ajuste das variáveis de ambiente no ambiente Production da Vercel.

Portanto:

**NÃO trate a autenticação como quebrada.**

O objetivo agora NÃO é implementar a Task 03.

O objetivo é descobrir exatamente:

* o que o projeto já possui;
* o que está funcionando;
* o que está parcialmente implementado;
* o que ainda não foi testado;
* o que está faltando;
* quais testes manuais devemos executar;
* quais riscos existem;
* quais pontos precisam ser resolvidos antes da Task 03;
* e qual é o verdadeiro estado técnico atual do sistema.

---

# REGRA PRINCIPAL

NESTA ETAPA, NÃO IMPLEMENTE NOVAS FUNCIONALIDADES.

NÃO faça refatorações amplas.

NÃO altere banco de dados.

NÃO altere RLS.

NÃO altere dependências.

NÃO altere variáveis da Vercel.

NÃO altere arquitetura.

NÃO tente antecipar a Task 03.

Primeiro AUDITE.

Caso encontre problemas, documente-os e classifique-os.

Só faça alteração se existir algum problema absolutamente crítico que impeça até mesmo a auditoria; nesse caso, pare e explique antes de modificar.

---

# FASE 1 — INVENTÁRIO COMPLETO DO PROJETO

Faça uma varredura completa no repositório.

Mapeie:

* estrutura de diretórios;
* framework;
* versão;
* TypeScript;
* App Router;
* Route Handlers;
* middleware/proxy;
* services;
* repositories;
* libs;
* hooks;
* contexts;
* components;
* páginas;
* schemas;
* tipos;
* utilitários;
* configuração Supabase;
* autenticação;
* autorização;
* sessões;
* banco de dados;
* scripts;
* migrations/SQL;
* configurações;
* dependências relevantes.

Produza uma visão arquitetural semelhante a:

Frontend
↓
API Routes
↓
Services
↓
Repositories
↓
Supabase
↓
PostgreSQL

Adapte ao que realmente existir no projeto.

Não assuma arquitetura apenas pelo nome dos arquivos.

---

# FASE 2 — MAPEAR FUNCIONALIDADES EXISTENTES

Identifique todas as funcionalidades já implementadas.

Agrupe por domínio.

Exemplo:

## Autenticação

* setup admin
* login
* logout
* refresh token
* usuário atual (/me)
* registro
* recuperação de senha
* redefinição de senha
* alteração de senha
* sessões
* revogação de sessões
* middleware/proxy
* proteção de rotas
* roles/permissões

## Produtos

Identificar todas as operações existentes.

## Locais

Identificar todas as operações existentes.

## Corredores

Identificar todas as operações existentes.

## Gavetas

Identificar todas as operações existentes.

## Outros módulos

Descobrir automaticamente.

Para cada funcionalidade, informar:

STATUS:

* IMPLEMENTADA
* PARCIAL
* AUSENTE
* DUPLICADA
* POSSIVELMENTE NÃO UTILIZADA

Não confundir existência de arquivo com funcionalidade efetivamente implementada.

---

# FASE 3 — AUDITORIA DA TASK 02

A Task 02 já está funcionando.

Não reabrir o diagnóstico anterior sem evidência de novo problema.

Auditar apenas para determinar seu estado final.

Mapear:

Cadastro/setup admin
→ Login
→ Access Token
→ Refresh Token
→ Sessão
→ Cookie
→ Middleware/Proxy
→ /me
→ Logout
→ Recuperação de senha
→ Alteração de senha

Verificar se os componentes existem e estão conectados corretamente.

Classificar cada fluxo como:

* IMPLEMENTADO E TESTÁVEL
* IMPLEMENTADO MAS NÃO VALIDADO MANUALMENTE
* PARCIAL
* AUSENTE

Não modificar nada nesta fase.

---

# FASE 4 — ROTAS DA API

Liste TODAS as rotas existentes.

Para cada rota informar:

* método HTTP;
* caminho;
* finalidade;
* pública ou privada;
* autenticação necessária;
* role necessária;
* service utilizado;
* repository utilizado;
* validação existente;
* principais status HTTP retornados.

Exemplo:

| Método | Endpoint        | Autenticação | Função        |
| ------ | --------------- | ------------ | ------------- |
| POST   | /api/auth/login | Pública      | Login         |
| GET    | /api/auth/me    | JWT          | Usuário atual |

Gerar a tabela com as rotas reais do projeto.

---

# FASE 5 — ROTAS FRONTEND

Mapear todas as páginas.

Para cada página:

* rota;
* finalidade;
* pública ou protegida;
* API utilizada;
* estado de implementação;
* tratamento de loading;
* tratamento de erro;
* tratamento de vazio;
* redirects;
* autorização.

Verificar inconsistências entre frontend e backend.

Exemplo:

Frontend chama endpoint que não existe.

Backend possui endpoint que nenhuma tela usa.

---

# FASE 6 — BANCO DE DADOS

Mapear a estrutura utilizada pelo código.

Identificar:

* tabelas;
* campos;
* PK;
* FK;
* constraints;
* relacionamentos;
* índices identificáveis;
* soft delete;
* timestamps;
* roles;
* sessões;
* tokens;
* entidades do estoque.

Não alterar banco.

Produzir um mapa conceitual dos relacionamentos.

Exemplo:

USUARIO
↓
SESSAO

LOCAL
↓
CORREDOR
↓
GAVETA
↓
PRODUTO

Mas use somente relacionamentos comprovados pelo código/schema.

---

# FASE 7 — CRUDs

Para cada entidade do sistema, verificar se existe:

CREATE
READ
UPDATE
DELETE

ou, quando aplicável:

SOFT DELETE
REATIVAR

Criar matriz semelhante:

| Entidade | Criar | Listar | Buscar | Editar | Excluir | Reativar |
| -------- | ----- | ------ | ------ | ------ | ------- | -------- |

Usar as entidades reais.

Identificar operações faltantes ou parcialmente implementadas.

---

# FASE 8 — VALIDAÇÃO DE DADOS

Auditar:

* validação do frontend;
* validação do backend;
* campos obrigatórios;
* tipos;
* limites;
* normalização;
* sanitização;
* mensagens de erro.

Verificar especialmente:

* email;
* senha;
* nomes;
* códigos;
* quantidade;
* preços, se existirem;
* identificadores;
* estoque;
* localização.

Não implementar validações novas ainda.

Somente documentar gaps.

---

# FASE 9 — AUTORIZAÇÃO E SEGURANÇA

Auditar o estado atual sem fazer hardening nesta etapa.

Verificar:

* rotas públicas;
* rotas privadas;
* JWT;
* refresh;
* sessões;
* cookies;
* roles;
* proteção server-side;
* middleware/proxy;
* service role do Supabase;
* variáveis server-side;
* variáveis NEXT_PUBLIC;
* RLS;
* exposição de secrets;
* logs sensíveis;
* endpoints administrativos.

Classificar achados:

CRÍTICO
ALTO
MÉDIO
BAIXO
MELHORIA FUTURA

Não transformar toda sugestão de segurança em blocker da Task 03.

---

# FASE 10 — TRATAMENTO DE ERROS

Procure:

* catch vazio;
* catch genérico;
* erros silenciosos;
* status HTTP incorretos;
* mensagens inconsistentes;
* informações técnicas expostas ao usuário;
* console.log temporário;
* console.error temporário;
* logs de diagnóstico esquecidos;
* mensagens sem tratamento no frontend.

Identificar especificamente se ainda existe código temporário proveniente da investigação da Task 02.

---

# FASE 11 — CÓDIGO TEMPORÁRIO E RESÍDUOS

Procurar:

* `/api/auth/diagnostico`;
* logs temporários;
* comentários TODO;
* FIXME;
* código comentado;
* arquivos não utilizados;
* imports não utilizados;
* funções não chamadas;
* componentes órfãos;
* endpoints sem consumidor;
* código legado;
* placeholders;
* secrets fictícios;
* URLs placeholder.

IMPORTANTE:

Se `/api/auth/diagnostico` ainda existir após o encerramento da Task 02, classificá-lo como código temporário a remover.

Não remover ainda.

---

# FASE 12 — QUALIDADE DO CÓDIGO

Avaliar:

* separação de responsabilidades;
* duplicação;
* tamanho das funções;
* acoplamento;
* services;
* repositories;
* tipagem;
* `any`;
* nomenclatura;
* organização;
* consistência;
* tratamento assíncrono;
* abstrações desnecessárias.

Não refatorar.

Classificar apenas o que realmente merece atenção.

---

# FASE 13 — DEPENDÊNCIAS

Auditar package.json e package-lock.json.

Identificar:

* dependências utilizadas;
* dependências possivelmente não utilizadas;
* dependências duplicadas;
* pacotes obsoletos;
* pacotes de tipos desnecessários;
* vulnerabilidades conhecidas já reportadas pelo npm.

NÃO executar:

npm update

NÃO executar:

npm audit fix --force

Pode executar:

npm audit

somente para análise, sem alteração automática.

Separar vulnerabilidades relevantes de ruído de dependência transitiva.

---

# FASE 14 — BUILD E QUALIDADE ESTÁTICA

Executar:

npm run lint

npm run build

Se existir:

npm run typecheck

Se existirem testes automatizados:

executá-los.

Não instalar novos frameworks de teste nesta etapa.

Registrar resultados.

---

# FASE 15 — COBERTURA DE TESTES EXISTENTE

Descobrir se existem:

* testes unitários;
* testes de integração;
* testes de API;
* testes E2E;
* testes de componentes.

Informar:

* framework;
* quantidade aproximada;
* módulos cobertos;
* módulos sem cobertura.

Caso não existam testes automatizados, informar claramente.

Não implementar testes ainda.

---

# FASE 16 — PLANO COMPLETO DE TESTES MANUAIS

Esta é uma das partes mais importantes da auditoria.

Produzir um CHECKLIST DE QA MANUAL executável pelo desenvolvedor.

Separar por módulo.

## Autenticação

Incluir pelo menos:

* criação do admin;
* login válido;
* senha inválida;
* email inexistente;
* campos vazios;
* logout;
* acessar rota privada sem autenticação;
* acessar rota privada autenticado;
* refresh token;
* refresh inválido;
* sessão expirada;
* /me;
* troca de senha;
* senha antiga após alteração;
* recuperação de senha;
* reset de senha;
* múltiplas sessões;
* revogação de sessão.

## Produtos

Criar casos reais de:

* cadastro;
* leitura;
* edição;
* exclusão;
* reativação, se existente;
* campos obrigatórios;
* valores inválidos;
* duplicidade;
* limites;
* relações.

## Locais / Corredores / Gavetas

Criar testes de:

* criação;
* edição;
* exclusão;
* relacionamento pai-filho;
* tentativa de excluir pai com filhos;
* registros inexistentes;
* IDs inválidos;
* duplicidades.

Adicionar testes específicos para todas as funcionalidades encontradas no projeto.

Para cada teste informar:

* ID;
* pré-condição;
* passos;
* dados de teste;
* resultado esperado;
* prioridade.

Classificar:

P0 — crítico
P1 — importante
P2 — secundário

---

# FASE 17 — TESTES NEGATIVOS

Criar seção específica com cenários como:

* payload vazio;
* JSON malformado;
* tipo incorreto;
* string onde deveria ser número;
* ID inexistente;
* ID inválido;
* recurso deletado;
* acesso não autorizado;
* token expirado;
* token adulterado;
* role incorreta;
* campos excessivamente grandes;
* campos com espaços;
* duplicidade;
* concorrência básica, quando relevante.

---

# FASE 18 — TESTES DE INTEGRAÇÃO MANUAL

Mapear fluxos completos.

Exemplo conceitual:

Admin
↓
Login
↓
Cria local
↓
Cria corredor
↓
Cria gaveta
↓
Cria produto
↓
Associa produto
↓
Consulta produto
↓
Edita
↓
Exclui
↓
Valida comportamento das relações

Criar os fluxos de integração reais com base no código atual.

---

# FASE 19 — EXPERIÊNCIA DO USUÁRIO

Auditar superficialmente:

* loading;
* erro;
* sucesso;
* formulários;
* redirects;
* feedback visual;
* estados vazios;
* confirmação de exclusão;
* responsividade aparente pelo código;
* navegação;
* mensagens.

Não redesenhar interface.

Apenas registrar problemas claros.

---

# FASE 20 — PRONTIDÃO PARA TASK 03

Após toda a auditoria, responder:

## O PROJETO ESTÁ PRONTO PARA A TASK 03?

Escolher:

SIM

SIM, COM RESSALVAS

NÃO

Justificar.

Separar pendências em:

### BLOQUEADORES

Precisam ser resolvidos antes da Task 03.

### RECOMENDADOS

Seria melhor resolver antes, mas não impedem a Task 03.

### BACKLOG

Podem ser tratados posteriormente.

---

# FASE 21 — NÃO IMPLEMENTAR A TASK 03

IMPORTANTE:

Mesmo que seja possível inferir qual é a Task 03 pelo projeto:

NÃO IMPLEMENTE.

NÃO CRIE arquivos da Task 03.

NÃO antecipe código.

Primeiro precisamos revisar este relatório.

---

# RELATÓRIO FINAL OBRIGATÓRIO

Entregar um relatório estruturado:

# 1. Resumo Executivo

Estado geral do projeto.

# 2. Arquitetura Atual

Mapa das camadas e principais tecnologias.

# 3. Funcionalidades Existentes

O que já está implementado.

# 4. Status das Tasks Anteriores

Especialmente Task 01 e Task 02 com base no código atual.

# 5. Rotas Backend

Tabela completa.

# 6. Páginas Frontend

Tabela completa.

# 7. Modelo de Dados

Entidades e relacionamentos.

# 8. Matriz CRUD

Operações existentes por entidade.

# 9. Autenticação e Segurança

Estado atual.

# 10. Problemas Encontrados

Para cada um:

ID
SEVERIDADE
ARQUIVO
PROBLEMA
IMPACTO
RECOMENDAÇÃO

# 11. Código Temporário / Dívida Técnica

Listagem.

# 12. Testes Automatizados Existentes

Cobertura atual.

# 13. Checklist Completo de Testes Manuais

Casos executáveis.

# 14. Fluxos de Integração

Cenários ponta a ponta.

# 15. Bloqueadores Antes da Task 03

Somente problemas realmente impeditivos.

# 16. Recomendações Antes da Task 03

Melhorias importantes mas não bloqueantes.

# 17. Backlog Futuro

Problemas que podem esperar.

# 18. Veredito

PRONTO PARA TASK 03:
SIM / SIM COM RESSALVAS / NÃO

Justificativa técnica.

---

# PRINCÍPIOS DESTA AUDITORIA

Não confundir:

"arquivo existe"

com:

"funcionalidade está pronta".

Não confundir:

"build passa"

com:

"sistema funciona".

Não confundir:

"endpoint retorna 200"

com:

"regra de negócio está correta".

Não criar problemas artificiais apenas por preferência arquitetural.

Não recomendar refatoração sem benefício concreto.

Não expandir o escopo.

A finalidade desta auditoria é produzir uma fotografia técnica fiel do projeto antes de começarmos a Task 03.
