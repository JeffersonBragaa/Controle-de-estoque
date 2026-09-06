# 📦 Controle de Estoque Inteligente
## Master Project Context — Project Handoff

> **Projeto:** Controle de Estoque Inteligente
> **Objetivo deste documento:** permitir que outra LLM/desenvolvedor assuma o projeto a partir do estado atual, preservando decisões, arquitetura, problemas, restrições e próximos passos.
>
> **Regra de fidelidade:** este documento diferencia fatos recuperados do histórico de inferências e pontos ainda não confirmados. Quando uma informação estrutural não está disponível, ela **não deve ser inventada**.

---

## Índice

1. [Identidade e Objetivo](#1-identidade-e-objetivo-do-projeto)
2. [Histórico do Desenvolvimento](#2-histórico-do-desenvolvimento)
3. [Estado Atual do Projeto](#3-estado-atual-do-projeto)
4. [Stack Tecnológica](#4-stack-tecnológica)
5. [Arquitetura do Sistema](#5-arquitetura-do-sistema)
6. [Estrutura do Projeto](#6-estrutura-do-projeto)
7. [Banco de Dados](#7-banco-de-dados)
8. [Backend e APIs](#8-backend-e-apis)
9. [Frontend](#9-frontend)
10. [Regras de Negócio](#10-regras-de-negócio)
11. [Parte "Inteligente"](#11-parte-inteligente)
12. [Prompts e IA](#12-prompts-e-ia)
13. [Autenticação e Segurança](#13-autenticação-e-segurança)
14. [Task 02 — Estado Final](#14-task-02--estado-final)
15. [Código Temporário da Task 02](#15-código-temporário-da-task-02)
16. [Bugs e Problemas](#16-bugs-e-problemas)
17. [Problemas de Ambiente Local](#17-problemas-relacionados-a-ambiente-local)
18. [Validação do Projeto](#18-validação-do-projeto)
19. [Dependências e Vulnerabilidades](#19-dependências-e-vulnerabilidades)
20. [Decision Log](#20-decision-log)
21. [Do Not Break](#21-do-not-break--não-quebrar)
22. [Pendências](#22-pendências)
23. [Roadmap Real Conhecido](#23-roadmap-real-conhecido)
24. [Próximo Passo Exato](#24-próximo-passo-exato)
25. [Escopo da Auditoria Pré-Task 03](#25-escopo-da-auditoria-pré-task-03)
26. [Protocolo de Trabalho para a Próxima LLM](#26-protocolo-de-trabalho-para-a-próxima-llm)
27. [Glossário](#27-glossário)
28. [Mapa de Contexto](#28-mapa-de-contexto)
29. [Principais Riscos](#29-principais-riscos)
30. [Critério de Prontidão para Task 03](#30-critério-de-prontidão-para-task-03)
31. [Resumo Executivo Final](#31-resumo-executivo-final)
32. [Instrução Final para a Próxima LLM](#32-instrução-final-para-a-próxima-llm)

---

## 1. Identidade e Objetivo do Projeto

### 1.1 Nome

**Controle de Estoque Inteligente**

O nome representa um sistema de controle de estoque com backend, frontend, autenticação e uma visão futura de recursos inteligentes.

---

### 1.2 Público-alvo / Personas

O público-alvo principal são **microempreendedores e pequenos negócios** — empreendedores que normalmente não possuem estrutura administrativa ou tecnológica complexa e precisam de uma ferramenta simples para organizar produtos, estoque e localização.

> O sistema **não** está sendo pensado para grandes empresas, grandes centros de distribuição ou operações logísticas complexas.

**Persona principal:** Microempreendedor dono ou responsável pelo próprio negócio, que precisa de uma solução:

- Simples de aprender
- Rápida de utilizar
- Visualmente clara
- Acessível
- Prática para o dia a dia
- Adequada para negócios pequenos
- Menos complexa do que um ERP tradicional

**Exemplos de negócios atendidos:**

- Lojas pequenas de eletrônicos e acessórios
- Lojas de informática
- Lojas de celulares e assistência técnica
- Pequenos comércios
- Salões de cabeleireiro / salões de unha / estúdios de beleza / barbearias
- Pequenos negócios de estética
- Microempresas que precisam controlar materiais, produtos ou insumos

> Esses exemplos **não limitam** o sistema — representam o tipo de operação para o qual o produto deve ser adequado.

---

### 1.3 Característica Central da Persona

O usuário não quer administrar um sistema empresarial complexo. Ele precisa conseguir responder perguntas como:

> *"O que eu tenho em estoque?"*
> *"Onde está esse produto?"*
> *"Quanto eu tenho?"*
> *"O que está acabando?"*
> *"O que preciso repor?"*
> *"Quais produtos estão parados?"*

...sem precisar navegar por uma solução excessivamente complexa.

**Diretriz central:**
> **Complexidade técnica internamente → Simplicidade operacional externamente.**

---

### 1.4 Problema que o Sistema Resolve

O sistema resolve a dificuldade de pequenos negócios em organizar e controlar o estoque de forma simples e centralizada.

Atualmente muitos micro negócios controlam o estoque via:
- Memória
- Anotações / cadernos
- Planilhas
- Aplicativos genéricos
- Sistemas muito além da necessidade do negócio

O **Controle de Estoque Inteligente** pretende oferecer uma alternativa mais adequada a esse contexto.

---

### 1.5 Objetivo Principal

Construir uma aplicação web de controle de estoque com arquitetura organizada, autenticação segura e separação clara entre frontend, regras de negócio, acesso a dados e infraestrutura — voltada para microempreendedores.

---

### 1.6 Visão do Produto

A visão de produto é maior do que um CRUD simples.

O foco **não** é apenas disponibilizar CRUDs. O foco é **transformar os dados do estoque em informações úteis** para o pequeno empreendedor.

A aplicação deve funcionar como um **assistente de gestão de estoque** — reduzindo o esforço necessário para controlar o estoque e tornando informações importantes mais fáceis de compreender.

> ⚠️ **A definição funcional completa da "inteligência" do produto ainda não está suficientemente documentada.**

Não se deve assumir que previsão de demanda, Machine Learning, LLM, RAG, agentes etc. já estejam implementados.

---

### 1.7 O que Significa "Inteligente"

No contexto deste projeto, "inteligente" significa que o sistema **não ficará limitado a armazenar informações**. A visão é que, à medida que o projeto evolua, ele seja capaz de:

- Identificar situações importantes
- Gerar alertas
- Auxiliar o empreendedor
- Encontrar padrões
- Sugerir ações
- Transformar dados históricos em informações úteis
- Reduzir tarefas manuais
- Ajudar na tomada de decisão

> `STATUS:` visão definida; implementação e escopo detalhado da camada de inteligência ainda precisam ser confirmados.

---

### 1.8 Diretriz de Produto

O público-alvo deve influenciar diretamente as decisões de UX, arquitetura funcional e evolução do produto.

> Uma funcionalidade pode ser tecnicamente poderosa e, ainda assim, ser inadequada para o projeto caso aumente desnecessariamente a complexidade para o microempreendedor.

**A pergunta central para novas funcionalidades deve ser:**
> *"Isso realmente ajuda um pequeno empreendedor a controlar melhor o negócio?"*

---

## 2. Histórico do Desenvolvimento

### 2.1 Fase Inicial

O projeto foi concebido como uma aplicação de controle de estoque utilizando:

- Next.js + TypeScript
- Supabase / PostgreSQL
- Autenticação própria
- APIs internas
- Separação em camadas

A arquitetura evoluiu no sentido de evitar colocar regras de negócio diretamente nos Route Handlers.

---

### 2.2 Evolução Arquitetural

```
Route Handler
      │
      ▼
Service
      │
      ▼
Repository
      │
      ▼
Supabase Client
      │
      ▼
PostgreSQL
```

A intenção é separar:

| Camada | Responsabilidade |
|---|---|
| **Route Handler** | Camada HTTP |
| **Service** | Regras de negócio / orquestração |
| **Repository** | Acesso aos dados |
| **Supabase** | Comunicação com o PostgreSQL |

---

### 2.3 Segurança / Autenticação

Uma das maiores fases de evolução do projeto foi a autenticação. O projeto precisou tratar:

- Cadastro / login / logout
- JWT + refresh token
- Sessões + cookies
- Alteração de senha
- Recuperação e reset de senha
- Provisionamento de administrador
- Proteção de rotas
- Variáveis de ambiente
- Hash de senha

---

### 2.4 Problema Crítico Encontrado na Task 02

> **O administrador conseguia ser cadastrado/provisionado, mas o login falhava, aparentando que o usuário não existia.**

**Hipóteses investigadas:**

- Problema de importação/compatibilidade do `bcryptjs`
- Problema de RLS
- Chave usada no Supabase
- Variáveis de ambiente
- Secrets de JWT
- Conexão com banco
- Fluxo de autenticação
- Sessão

---

### 2.5 Diagnóstico Temporário

Foi criado um endpoint temporário `/api/auth/diagnostico` para testar:

1. Variáveis de ambiente
2. Consulta do usuário
3. Formato do hash
4. bcrypt
5. JWT
6. Sessões
7. Fluxo completo de login

O diagnóstico foi concebido para **não revelar**: senha, hash completo, JWT, cookies ou secrets.

---

### 2.6 Resultado da Task 02

- ✅ Variáveis da Vercel foram corrigidas
- ✅ Ambiente de produção passou a funcionar
- ✅ Autenticação está funcionando em produção
- ✅ Task 02 considerada concluída

> **Task 02 = CONCLUÍDA / FUNCIONANDO EM PRODUÇÃO**
>
> Não existe motivo para reabrir a investigação anterior sem evidência de regressão.

---

## 3. Estado Atual do Projeto

### 3.1 Implementado

| Módulo | Status |
|---|---|
| Aplicação Next.js | ✅ |
| Frontend web | ✅ |
| Backend via Route Handlers | ✅ |
| Supabase + PostgreSQL | ✅ |
| Autenticação completa | ✅ |
| Login / logout / refresh | ✅ |
| Sessões | ✅ |
| Cadastro / recuperação / reset de senha | ✅ |
| Provisionamento / setup de administrador | ✅ |
| Produtos (CRUD + reativação) | ✅ |
| Locais / corredores / gavetas | ✅ |
| Proteção das APIs | ✅ |
| Arquitetura Service/Repository | ✅ |
| Deploy na Vercel | ✅ |
| Build + lint funcionando | ✅ |

---

### 3.2 Em Desenvolvimento

A próxima grande etapa é a evolução após a Task 02.

> `STATUS:` **AINDA NÃO INICIADA — PRECISA SER VALIDADO O ESCOPO EXATO**

---

### 3.3 Pendente

- Cobertura automatizada de testes
- Cobertura completa dos fluxos de negócio
- Definição completa da parte "inteligente"
- Revisão do código temporário da Task 02
- Revisão dos logs temporários
- Tratamento de dívida técnica
- Análise das vulnerabilidades de dependências
- Revisão da convenção `middleware` → `proxy`
- Auditoria completa das regras de autorização
- Documentação definitiva do modelo de banco

---

### 3.4 Bloqueado

Não existe atualmente um bloqueador técnico conhecido.

> **PRECISA SER VALIDADO** se a auditoria pré-Task 03 identificará algum bloqueador real.

---

### 3.5 Descartado

Não existe informação suficiente para afirmar que alguma funcionalidade de negócio importante foi formalmente descartada.

---

## 4. Stack Tecnológica

| Tecnologia | Versão | Função | Status |
|---|---|---|---|
| Next.js | 16.2.9 | Framework web | ✅ Implementado |
| TypeScript | strict | Linguagem/tipagem | ✅ Implementado |
| Supabase JS | 2.109.0 | Acesso ao banco | ✅ Implementado |
| PostgreSQL | via Supabase | Banco relacional | ✅ Implementado |
| bcryptjs | 3.0.3 | Hash de senha | ✅ Implementado |
| jose | 6.2.8 | JWT | ✅ Implementado |
| Vercel | — | Deploy | ✅ Implementado |
| npm | 9.2.0 (local) | Gerenciamento de deps | ✅ |
| Node.js | 22.22.1 (local) | Ambiente de execução | ✅ |
| Git / GitHub | — | Controle de versão | ✅ Utilizado |
| Postman | — | Testes das APIs | ✅ Utilizado |

### 4.1 bcryptjs `3.0.3`

Utilizado para criação de hashes e comparação de senha durante o login. Houve investigação específica de compatibilidade da versão 3 com imports.

### 4.2 jose `6.2.8`

Escolhida para JWT devido à compatibilidade com ambientes modernos / Edge Runtime.

### 4.3 Next.js `16.2.9`

> ⚠️ O build apresenta warning:
> ```
> The "middleware" file convention is deprecated. Please use "proxy" instead.
> ```
> Isso **não** impediu o build.
> **STATUS:** Warning / Dívida técnica — não deve ser convertido automaticamente em refatoração sem analisar o uso atual.

---

## 5. Arquitetura do Sistema

### 5.1 Arquitetura Lógica

```
┌─────────────────────┐
│      Frontend       │
│      Next.js        │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│    Route Handlers   │
│       /api/*        │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│      Services       │
│   Business Rules    │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│    Repositories     │
│    Data Access      │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│   Supabase Client   │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  PostgreSQL / DB    │
└─────────────────────┘
```

### 5.2 Fluxo de Autenticação

```
Login
  │
  ▼
Route Handler
  │
  ▼
Auth Service
  ├── buscar usuário
  ├── comparar senha com bcrypt
  ├── gerar access JWT
  ├── gerar refresh JWT/session
  │
  ▼
Cookie / sessão
  │
  ▼
Request autenticada
  │
  ▼
Middleware / Proxy
  │
  ▼
API protegida
```

### 5.3 Separação de Responsabilidades

```
HTTP  ≠  Business Logic  ≠  Data Access
```

- Route Handler **não** deve concentrar regra de negócio
- Repository **não** deve assumir responsabilidades HTTP
- Service **não** deve depender de detalhes de apresentação

---

## 6. Estrutura do Projeto

> ⚠️ Esta é a estrutura **conhecida/conceitual**. Os nomes exatos precisam ser verificados no repositório antes de qualquer alteração.

```
projeto/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/         # login, logout, me, refresh, register, setup-admin
│   │   │   │   ├── change-password/
│   │   │   │   ├── diagnostico/   # TEMPORÁRIO
│   │   │   │   ├── forgot-password/
│   │   │   │   ├── login/
│   │   │   │   ├── logout/
│   │   │   │   ├── me/
│   │   │   │   ├── refresh/
│   │   │   │   ├── register/
│   │   │   │   ├── reset-password/
│   │   │   │   ├── sessions/
│   │   │   │   └── setup-admin/
│   │   │   ├── produtos/
│   │   │   ├── locais/
│   │   │   ├── corredores/
│   │   │   └── gavetas/
│   │   ├── login/
│   │   ├── forgot-password/
│   │   ├── reset-password/
│   │   ├── produtos/
│   │   └── localizacoes/
│   ├── services/
│   ├── repository/
│   ├── lib/
│   ├── hooks/
│   ├── contexts/
│   ├── components/
│   ├── types/
│   └── middleware.ts
├── database/
│   ├── auth.sql
│   ├── setup.sql
│   └── 002_produtos_modelo.sql
└── package.json
```

---

## 7. Banco de Dados

### 7.1 Entidades Conhecidas

| Entidade | Tabela | Status |
|---|---|---|
| Usuários | `usuarios` | ✅ Confirmado |
| Sessões | `sessoes` | ✅ Confirmado |
| Produtos | `produtos` | ✅ Confirmado |
| Locais | `locais` | ✅ Confirmado |
| Corredores | `corredores` | ✅ Confirmado |
| Gavetas | `gavetas` | ✅ Confirmado |
| Password Resets | `password_resets` | ✅ Confirmado |
| Audit Logs | `audit_logs` | ✅ Confirmado |

### 7.2 Usuários

A tabela `usuarios` participa diretamente do login.

### 7.3 Sessões

Estrutura de sessão acessada em `/api/auth/sessions`.

### 7.4 Password Reset

Infraestrutura de recuperação/reset de senha em `password_resets`.

### 7.5 Auditoria

Referenciada como `audit_logs`. Uso exato, campos e cobertura devem ser validados.

### 7.6 Estado do Banco

> ⚠️ **Regra fundamental — durante auditorias, o banco existente deve ser tratado como estado preservado.**

Não foram autorizadas alterações arbitrárias em:
- Tabelas / dados
- Policies / relacionamentos
- Migrations

---

## 8. Backend e APIs

### 8.1 Endpoints de Autenticação

| Método | Endpoint | Função | Estado |
|---|---|---|---|
| `POST` | `/api/auth/login` | Login | ✅ Implementado |
| `POST` | `/api/auth/logout` | Logout | ✅ Implementado |
| `POST` | `/api/auth/refresh` | Renovação de sessão/token | ✅ Implementado |
| `GET` | `/api/auth/me` | Usuário autenticado | ✅ Implementado |
| `POST` | `/api/auth/register` | Cadastro | ✅ Implementado |
| `POST` | `/api/auth/setup-admin` | Setup/provisionamento admin | ✅ Implementado |
| `POST` | `/api/auth/change-password` | Alteração de senha | ✅ Implementado |
| `POST` | `/api/auth/forgot-password` | Solicitação de recuperação | ✅ Implementado |
| `POST` | `/api/auth/reset-password` | Reset de senha | ✅ Implementado |
| `GET` | `/api/auth/sessions` | Listagem de sessões | ✅ Implementado |
| `DELETE` | `/api/auth/sessions` | Encerramento de sessões | ✅ Implementado |
| `POST` | `/api/auth/diagnostico` | Diagnóstico temporário | ⚠️ TEMPORÁRIO |

### 8.2 Produtos

```
GET    /api/produtos              → listar
POST   /api/produtos              → criar
GET    /api/produtos/[id]         → buscar por ID
PUT    /api/produtos/[id]         → atualizar
DELETE /api/produtos/[id]         → desativar (soft delete)
PATCH  /api/produtos/[id]/reativar → reativar
```

### 8.3 Locais

```
GET    /api/locais        → listar
POST   /api/locais        → criar
PUT    /api/locais/[id]   → atualizar
DELETE /api/locais/[id]   → excluir
```

### 8.4 Corredores

```
GET    /api/corredores        → listar
POST   /api/corredores        → criar
PUT    /api/corredores/[id]   → atualizar
DELETE /api/corredores/[id]   → excluir
```

### 8.5 Gavetas

```
GET    /api/gavetas        → listar
POST   /api/gavetas        → criar
PUT    /api/gavetas/[id]   → atualizar
DELETE /api/gavetas/[id]   → excluir
```

> **Regra importante:** não assumir endpoints adicionais que não estejam confirmados no repositório.

---

## 9. Frontend

### 9.1 Páginas Conhecidas

| Rota | Finalidade | Proteção |
|---|---|---|
| `/` | Dashboard | ✅ Protegida |
| `/login` | Formulário de login | ❌ Pública |
| `/forgot-password` | Solicitação de recuperação | ❌ Pública |
| `/reset-password` | Redefinição de senha com token | ❌ Pública |
| `/produtos` | Listagem + CRUD de produtos | ✅ Protegida |
| `/produtos/novo` | Cadastro de produto | ✅ Protegida |
| `/localizacoes` | Gerenciamento de localizações | ✅ Protegida |

---

## 10. Regras de Negócio

### 10.1 Produtos

- Produto pode ser **desativado** (soft delete) e posteriormente **reativado**
- Status: `ATIVO` ou `INATIVO`
- Verificação de duplicidade por nome
- Localização armazenada como strings (local, corredor, gaveta) — **sem FK para as tabelas de localização**

> ⚠️ A não utilização de FK implica que renomear um local **não atualiza** automaticamente os produtos vinculados.

### 10.2 Localização

Hierarquia física:

```
Local
  └── Corredor
        └── Gaveta
```

Exclusão respeita integridade referencial via validação no Service (não via FK de banco).

### 10.3 Estoque

> ⚠️ **NÃO DEFINIDO / PRECISA SER VALIDADO**

O histórico disponível não documenta com precisão: movimentações, entradas, saídas, ajustes, saldo, reservas, transferências ou inventário. Não se deve inventar regras de estoque apenas pelo nome do projeto.

### 10.4 Roles de Acesso

```
ADMIN (nível 3) > GERENTE (nível 2) > FUNCIONARIO (nível 1)
```

---

## 11. Parte "Inteligente"

### 11.1 Estado Conhecido

O nome do produto inclui **"Inteligente"**, demonstrando uma intenção de incorporar inteligência ao sistema. Entretanto, o histórico consolidado **não comprova** que recursos de IA tenham sido implementados.

### 11.2 Não Comprovado

> `STATUS:` **PENDENTE DE DECISÃO / PRECISA SER VALIDADO**

Os itens abaixo **não podem** ser declarados como implementados sem comprovação:

- Machine Learning / previsão de demanda
- LLM / RAG / embeddings
- Agentes
- Detecção estatística de anomalias
- Sugestão automática de reposição
- Prompt engineering / tool calling

---

## 12. Prompts e IA

Não existe, no contexto recuperado, um inventário confiável de prompts de produção do Controle de Estoque Inteligente.

> ⚠️ **CONTEXTO NÃO DISPONÍVEL NO HISTÓRICO**

**Importante:** não confundir este projeto com outros projetos do usuário:
- "Versátil de Filmes e Séries"
- Projetos de QA / Óctest
- Outros experimentos com OpenAI

---

## 13. Autenticação e Segurança

### 13.1 Método

```
bcryptjs  +  JWT (jose)  +  Sessões  +  Cookies HTTP-Only  +  Middleware/Proxy
```

### 13.2 Hash de Senha

- **Biblioteca:** `bcryptjs 3.0.3`
- Senha **nunca** é armazenada em texto puro

### 13.3 JWT

- **Biblioteca:** `jose 6.2.8`
- Secrets utilizados: `JWT_SECRET` e `JWT_REFRESH_SECRET`

### 13.4 Cookies

Flags utilizadas no cookie de refresh token:

| Flag | Valor |
|---|---|
| `HttpOnly` | `true` |
| `Secure` | `true` (em produção) |
| `SameSite` | `lax` |
| `Path` | `/` |

### 13.5 Variáveis de Ambiente

| Variável | Obrigatória | Observação |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | URL pública do projeto Supabase |
| `SUPABASE_URL` | ✅ | Mesmo valor, server-side |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | **Nunca expor ao cliente** |
| `SUPABASE_ANON_KEY` | ✅ | Chave pública, server-side |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Chave pública, client-side |
| `JWT_SECRET` | ✅ | Secret para access token |
| `JWT_REFRESH_SECRET` | ✅ | Secret para refresh token |
| `ADMIN_PROVISION_SECRET` | ✅ | Protege endpoints de provisionamento |
| `JWT_ACCESS_EXPIRY` | ❌ | Opcional — padrão: 15 min |
| `JWT_REFRESH_EXPIRY` | ❌ | Opcional — padrão: 7 dias |
| `INITIAL_ADMIN_NOME` | ❌ | Fallback para setup-admin |
| `INITIAL_ADMIN_EMAIL` | ❌ | Fallback para setup-admin |
| `INITIAL_ADMIN_PASSWORD` | ❌ | Fallback para setup-admin |
| `NEXT_PUBLIC_APP_URL` | ⚠️ | Necessário para links de reset de senha |

### 13.6 Restrição Crítica

> 🚫 **NUNCA utilizar `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY`**

A service role key **não deve** ser exposta ao cliente.

### 13.7 Fallbacks Perigosos

Durante a investigação existiam placeholders como `"sua-chave-anonima"` e `"sua-url-do-supabase.supabase.co"`. Esses fallbacks foram considerados perigosos e **removidos**. A aplicação deve falhar claramente quando variáveis obrigatórias não estiverem configuradas.

---

## 14. Task 02 — Estado Final

### Objetivo

Concluir a autenticação e segurança básica da aplicação.

### Problema Inicial

Admin cadastrado, mas login falhando em produção.

### Investigação

```
Admin → Banco → Hash → bcrypt → JWT → Sessão → Cookie → Middleware
```

### Resultado

```
✅ TASK 02 — CONCLUÍDA
Autenticação funcionando em produção após correção das variáveis na Vercel.
```

---

## 15. Código Temporário da Task 02

| Item | Arquivo | Tipo | Ação Necessária |
|---|---|---|---|
| Endpoint `/api/auth/diagnostico` | `diagnostico/route.ts` | Código temporário | Remover após Task 03 estável |
| Whitelist do diagnóstico no middleware | `middleware.ts` | Código temporário | Remover junto com endpoint |
| 7 `console.log` de trace | `authService.ts` | Log temporário | Remover |
| `console.log` de token de reset | `passwordResetService.ts` | Log de debug | Substituir por email real |
| `[USER_REPO]` console.error detalhado | `userRepository.ts` | Log diagnóstico | Simplificar |
| `[SESSION_REPO]` console.error detalhado | `sessionRepository.ts` | Log diagnóstico | Simplificar |

### Próximo Passo Obrigatório

Verificar no repositório todos os itens acima e classificar cada um como:

```
NECESSÁRIO  |  TEMPORÁRIO  |  DEVE SER REMOVIDO  |  DEVE SER SUBSTITUÍDO
```

> **Importante:** não remover automaticamente antes de confirmar se ainda são utilizados, se há dependências, se a Task 02 está realmente estável e se os logs contêm informação sensível.

---

## 16. Bugs e Problemas

### BUG-001 — Login do Admin

| Campo | Informação |
|---|---|
| **Sintoma** | Admin existente não conseguia realizar login |
| **Causa** | Configuração incorreta/incompleta das variáveis de ambiente na Vercel |
| **Solução** | Correção das variáveis na Vercel |
| **Status** | ✅ **RESOLVIDO** |

---

## 17. Problemas Relacionados a Ambiente Local

Durante a investigação local apareceram erros como:

```
Atenção: Variáveis de ambiente do Supabase não configuradas...
getaddrinfo ENOTFOUND https://sua-url-do-supabase.supabase.co
```

Isso demonstrou que o ambiente local não possuía as variáveis necessárias.

**Decisão operacional:** o usuário optou por testar o sistema diretamente em produção em vez de reconstruir o `.env.local`, pois não há clientes utilizando o sistema no momento.

> **Regra:** a inexistência do `.env.local` **não é um bloqueador** para continuar o projeto.

---

## 18. Validação do Projeto

| Comando | Resultado |
|---|---|
| `npm run lint` | ✅ 0 erros |
| `npm run build` | ✅ Sucesso (Turbopack) |
| Node.js | `v22.22.1` |
| npm | `9.2.0` |

---

## 19. Dependências e Vulnerabilidades

Durante `npm install` houve aviso sobre `@types/bcryptjs@3.0.0` como pacote de tipos potencialmente desnecessário/stub.

**npm audit:**
- `7 high severity vulnerabilities` (em dependências transitivas do Next.js — postcss e sharp)

> ⚠️ **NÃO executar `npm audit fix --force`** sem análise prévia. A correção forçada pode introduzir breaking changes.
>
> `STATUS:` 🟠 **PENDENTE DE AUDITORIA**

---

## 20. Decision Log

| ID | Decisão | Motivo | Consequência |
|---|---|---|---|
| D-001 | Usar Next.js | Framework full-stack adequado | Frontend e Route Handlers no mesmo projeto |
| D-002 | TypeScript strict | Maior segurança de tipagem | Build deve passar pela verificação TypeScript |
| D-003 | Supabase / PostgreSQL | PostgreSQL gerenciado e integração simples | Acesso a dados passa pelo Supabase Client |
| D-004 | Route → Service → Repository | Separação de responsabilidades | SQL e regra de negócio não ficam nas rotas |
| D-005 | bcryptjs para hash de senha | Hash seguro de senha | Login depende da compatibilidade correta da lib |
| D-006 | jose para JWT | Compatibilidade com Edge Runtime | JWT assinado e verificado no servidor/edge |
| D-007 | Não expor service role | Segurança | Service role key permanece exclusivamente no servidor |
| D-008 | Produção como ambiente principal de teste | Projeto sem clientes, uso restrito | Testes devem ser cuidadosos para não danificar dados reais |
| D-009 | Banco preservado durante auditorias | Auditoria identifica problemas antes da implementação | Nenhuma alteração estrutural durante checkpoint |

---

## 21. Do Not Break — Não Quebrar

### Arquitetura

Preservar a camada `Route Handler → Service → Repository → Supabase` sem justificativa técnica forte.

### Banco

🚫 **Não fazer sem autorização explícita:**
- Apagar tabelas
- Recriar banco
- Alterar dados
- Remover constraints
- Alterar RLS / relationships
- Criar migrations especulativas

### Autenticação

🚫 **Não reabrir ou modificar** o fluxo da Task 02 sem evidência concreta de problema.

### Secrets

🚫 **Nunca colocar no cliente:**
- `SUPABASE_SERVICE_ROLE_KEY`
- `JWT_SECRET`
- `JWT_REFRESH_SECRET`
- `ADMIN_PROVISION_SECRET`

### Contratos de API

Antes de alterar qualquer API, verificar:
1. Frontend
2. Service
3. Repository
4. Banco
5. Chamadas existentes

---

## 22. Pendências

### 🔴 Crítico

**C-001 — Confirmar integridade da autenticação pós-Task 02**

> Status: funcionando. Próxima ação: teste regressivo.

Critério — os seguintes fluxos devem funcionar consistentemente:

```
register → login → me → refresh → logout
change-password → forgot-password → reset-password → sessions
```

---

### 🟠 Alta Prioridade

| ID | Pendência |
|---|---|
| A-001 | Auditoria completa pré-Task 03 |
| A-002 | Auditar e remover `/api/auth/diagnostico` após confirmação |
| A-003 | Auditar logs temporários (nenhum deve revelar senha, token, hash ou secret) |
| A-004 | Auditoria de segurança: autorização, RBAC, cookies, JWT, RLS, inputs |

---

### 🟡 Média Prioridade

| ID | Pendência |
|---|---|
| M-001 | Verificar cobertura de testes automatizados |
| M-002 | Validar fluxos de integração Frontend → API → Service → Repository → DB |
| M-003 | Revisar dependências e vulnerabilidades (sem `--force`) |
| M-004 | Revisar `middleware` → `proxy` (depreciação do Next.js) |

---

### 🟢 Baixa Prioridade

| ID | Pendência |
|---|---|
| B-001 | Documentação técnica definitiva |
| B-002 | Avaliação de logging estruturado e monitoramento |

---

## 23. Roadmap Real Conhecido

```
FASE 1
Fundação / Estrutura Inicial
       │
       ▼
FASE 2
Autenticação / Segurança
       │
       ▼
TASK 02 ✅
Produção funcionando
       │
       ▼
CHECKPOINT
Auditoria completa
       │
       ▼
TASK 03
Próxima fase de desenvolvimento
       │
       ▼
Novos módulos / Inteligência
       │
       ▼
Testes / Qualidade
       │
       ▼
Hardening / Observabilidade
```

> ⚠️ O conteúdo funcional exato da Task 03 **não deve ser inventado** neste documento.

---

## 24. Próximo Passo Exato

### Onde paramos

Task 02 concluída. Sistema de autenticação funcional em produção.

### O que já foi concluído

- ✅ Autenticação
- ✅ Correção do problema de login
- ✅ Configuração das variáveis na Vercel
- ✅ Lint + build passando
- ✅ Validação da aplicação em produção

### ❌ O que NÃO devemos fazer agora

Não começar imediatamente a implementação da Task 03 sem verificar o estado real do projeto.

### ✅ Próxima ação recomendada

```
EXECUTAR AUDITORIA PRÉ-TASK 03

descobrir o que existe
       ↓
descobrir o que está incompleto
       ↓
descobrir o que foi deixado temporariamente
       ↓
descobrir inconsistências
       ↓
validar testes
       ↓
validar segurança
       ↓
confirmar que o projeto está pronto
       ↓
somente então iniciar Task 03
```

---

## 25. Escopo da Auditoria Pré-Task 03

### Estrutura

Mapear todo o repositório:
- Arquivos / módulos / services / repositories
- Components / hooks / contexts / schemas / tipos / utilitários
- APIs / migrations / configurações

### Funcionalidades

Classificar cada uma como:

| Status | Significado |
|---|---|
| `IMPLEMENTADA` | Funciona completamente |
| `PARCIAL` | Existe mas incompleta |
| `AUSENTE` | Prevista mas não implementada |
| `DUPLICADA` | Lógica repetida |
| `POSSIVELMENTE NÃO UTILIZADA` | Arquivo/função sem consumidor |

### Backend

Para cada API verificar: método, rota, autenticação, autorização, validação, service, repository, retorno, status codes e erros.

### Frontend

Para cada tela verificar: rota, proteção, APIs consumidas, loading, erro, vazio, redirect e autorização.

### Banco

Tabelas, campos, PK, FK, constraints, índices, relacionamentos, soft delete, timestamps, status, sessão e auditoria.

### Segurança

JWT, refresh, cookies, secrets, roles, RBAC, autorização, RLS, entradas e exposição de informações.

### Código Temporário

Pesquisar por:

```
diagnostico  |  TODO  |  FIXME  |  console.log
debug  |  placeholder  |  mock  |  temporário
```

### Validação

```bash
npm audit          # análise, sem --force
npm run lint       # 0 erros esperado
npm run build      # build limpo esperado
```

### Testes Manuais

Criar checklist detalhado cobrindo:

```
Login / Cadastro / Logout / Refresh / Me / Sessão / Troca de senha
Forgot password / Reset password

Produtos: criar → visualizar → editar → inativar → reativar
Locais / Corredores / Gavetas: CRUD + integridade referencial

Cenários inválidos / Autenticação ausente / Autorização incorreta
ID inexistente / Duplicidade / Campos obrigatórios / Estados vazios
```

---

## 26. Protocolo de Trabalho para a Próxima LLM

```
1. LER O CONTEXTO
       ↓
2. INSPECIONAR O REPOSITÓRIO
       ↓
3. CONFIRMAR O QUE ESTE DOCUMENTO AFIRMA
       ↓
4. IDENTIFICAR DIFERENÇAS
       ↓
5. NÃO ALTERAR NADA AINDA
       ↓
6. PRODUZIR AUDITORIA
       ↓
7. DEFINIR BLOQUEADORES
       ↓
8. VALIDAR TASK 03
       ↓
9. SOMENTE ENTÃO IMPLEMENTAR
```

### Regras de Ouro

| # | Regra |
|---|---|
| 1 | **Não reinventar** — antes de criar, procurar se já existe |
| 2 | **Não assumir** — quando não está comprovado, marcar como `PRECISA SER VALIDADO` |
| 3 | **Não quebrar contratos** — frontend e backend devem continuar compatíveis |
| 4 | **Não alterar o banco** sem necessidade — especialmente durante auditoria |
| 5 | **Não corrigir cinco coisas ao mesmo tempo** — mudanças devem ser isoladas |
| 6 | **Explicar impactos** — toda alteração importante deve informar o que mudou, por que, o que é afetado e como será validado |

---

## 27. Glossário

| Termo | Significado |
|---|---|
| Controle de Estoque Inteligente | Nome do sistema |
| Produto | Item cadastrado no estoque |
| Local | Estrutura física associada ao armazenamento |
| Corredor | Subdivisão de localização |
| Gaveta | Subdivisão física adicional |
| Route Handler | Entrada HTTP das APIs Next.js |
| Service | Camada de regras de negócio |
| Repository | Camada de acesso a dados |
| Supabase | Infraestrutura/backend utilizada pelo projeto |
| PostgreSQL | Banco relacional |
| JWT | Token utilizado na autenticação |
| Refresh Token | Token utilizado para renovação da sessão |
| bcrypt | Mecanismo de hash de senha |
| RBAC | Controle de acesso baseado em papéis |
| RLS | Row Level Security do PostgreSQL/Supabase |
| Task 02 | Fase de autenticação/segurança ✅ Concluída |
| Task 03 | Próxima etapa, sem escopo funcional confirmado |
| Diagnóstico | Endpoint temporário criado para investigar autenticação |
| Admin | Usuário administrativo utilizado no provisionamento/testes |

---

## 28. Mapa de Contexto

```
CONTROLE DE ESTOQUE INTELIGENTE
│
├── PRODUTO
│   ├── Produtos (CRUD + soft delete + reativação)
│   ├── Localizações
│   │   ├── Locais
│   │   ├── Corredores
│   │   └── Gavetas
│
├── FRONTEND
│   ├── / (Dashboard)
│   ├── /login
│   ├── /forgot-password
│   ├── /reset-password
│   ├── /produtos
│   ├── /produtos/novo
│   └── /localizacoes
│
├── BACKEND
│   ├── Auth (login, logout, refresh, me, register, setup-admin,
│   │         sessions, change-password, forgot-password, reset-password)
│   ├── Produtos
│   ├── Locais
│   ├── Corredores
│   └── Gavetas
│
├── ARQUITETURA
│   ├── Route Handlers
│   ├── Services
│   ├── Repositories
│   └── Supabase
│
├── BANCO
│   ├── usuarios / sessoes / password_resets / audit_logs
│   └── produtos / locais / corredores / gavetas
│
├── SEGURANÇA
│   ├── bcryptjs + jose + JWT + cookies HTTP-Only
│   ├── Sessions + secrets
│   └── Middleware / Proxy
│
├── INFRA
│   ├── Supabase + PostgreSQL
│   └── Vercel
│
└── PRÓXIMO PASSO
    └── AUDITORIA COMPLETA PRÉ-TASK 03
```

---

## 29. Principais Riscos

| # | Risco | Descrição |
|---|---|---|
| R1 | **Regressão de autenticação** | Qualquer alteração deve preservar login, refresh, session e logout |
| R2 | **Alteração acidental do banco** | Durante a próxima fase não deve haver modificações desnecessárias |
| R3 | **Diagnóstico em produção** | Endpoint `/api/auth/diagnostico` precisa ser auditado e removido |
| R4 | **Logs com informação sensível** | Os logs de debugging precisam ser revisados |
| R5 | **Dependências vulneráveis** | 7 vulnerabilidades high indicadas pelo npm audit |
| R6 | **Confusão entre projetos** | Não misturar com outros projetos do usuário (filmes, QA, Óctest) |
| R7 | **Implementar sem auditoria** | O maior risco é construir a Task 03 sobre uma fotografia incompleta do sistema |

---

## 30. Critério de Prontidão para Task 03

### Backend

- [ ] Todas as APIs conhecidas foram identificadas
- [ ] Proteção de endpoints foi validada
- [ ] Erros foram revisados
- [ ] Services/repositories estão mapeados

### Frontend

- [ ] Todas as páginas estão mapeadas
- [ ] APIs utilizadas foram identificadas
- [ ] Loading / error / empty states foram revisados

### Banco

- [ ] Schema conhecido foi documentado
- [ ] Relacionamentos foram confirmados
- [ ] RLS foi auditado

### Segurança

- [ ] Login validado
- [ ] Refresh validado
- [ ] Logout validado
- [ ] Cookies auditados
- [ ] Secrets auditados
- [ ] Diagnóstico temporário revisado

### Qualidade

- [ ] `npm run lint` — 0 erros
- [ ] `npm run build` — sucesso
- [ ] Testes manuais críticos executados
- [ ] Testes negativos executados

**Somente após todos os itens acima:**

```
✅ TASK 03 = READY
```

---

## 31. Resumo Executivo Final

### O que estamos construindo

O **Controle de Estoque Inteligente** é uma aplicação web para gerenciamento de estoque, produtos e localização física, construída com Next.js, TypeScript, Supabase/PostgreSQL e uma arquitetura em camadas — voltada para microempreendedores.

### Como funciona

```
Frontend  →  API (Route Handlers)  →  Service  →  Repository  →  Supabase  →  PostgreSQL
```

### Estado Atual

```
Task 02 ✅ CONCLUÍDA — Autenticação funcionando em produção
npm run lint  ✅ OK
npm run build ✅ OK
```

### Próxima Tarefa

```
AUDITORIA COMPLETA PRÉ-TASK 03

AUDITAR → MAPEAR → VALIDAR → TESTAR → IDENTIFICAR BLOQUEADORES
       → CONFIRMAR TASK 03 → IMPLEMENTAR
```

---

## 32. Instrução Final para a Próxima LLM

> Você está assumindo o desenvolvimento do projeto **Controle de Estoque Inteligente**.
>
> A Task 02 de autenticação está funcional em produção. **Não reabra problemas antigos sem evidência.**
>
> Seu primeiro objetivo **não** é implementar uma nova feature.
>
> Seu primeiro objetivo é **entender e auditar o estado real do repositório**.
>
> Faça uma varredura completa da aplicação antes de modificar qualquer coisa.
>
> Confirme todas as informações deste documento diretamente no código.
>
> Onde este documento disser **PRECISA SER VALIDADO**, valide.
>
> Onde este documento disser **NÃO DEFINIDO**, não invente — descubra.
>
> Onde este documento fizer inferências, confirme-as antes de utilizá-las como base para implementação.

---

## Estado de Transferência

```
Projeto: Controle de Estoque Inteligente
Status geral: FUNCIONAL / EM EVOLUÇÃO

Task 01: ✅ Trabalhada/concluída conforme histórico disponível
Task 02: ✅ CONCLUÍDA — autenticação funcionando em produção

Atual:
    ↓
CHECKPOINT DE AUDITORIA

Próximo passo:
    ↓
AUDITORIA PRÉ-TASK 03

Depois:
    ↓
TASK 03
```

> **Frase operacional para retomada:**
>
> *"Continue o desenvolvimento do Controle de Estoque Inteligente a partir deste handoff, começando pela auditoria pré-Task 03 e sem modificar o sistema antes de validar o estado atual."*
