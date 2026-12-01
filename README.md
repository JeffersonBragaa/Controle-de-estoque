# Sistema de Controle de Estoque 📦

Um sistema moderno e intuitivo para gerenciamento de estoque, construído com **Next.js (App Router)** e **TypeScript**. Focado em performance, acessibilidade e uma excelente experiência de usuário.

## 🚀 Funcionalidades

- **Dashboard Resumo:** Visualização rápida do total de produtos e dos últimos itens cadastrados.
- **Cadastro de Produtos:** Formulário completo com validação para adicionar novos itens ao estoque.
- **Consulta em Tempo Real:** Busca instantânea (case-insensitive) de produtos.
- **Gestão Completa (CRUD):** Edição, desativação e reativação de produtos.
- **Feedback Visual:** Sistema de notificações (Toasts) amigáveis para ações de sucesso ou erro.
- **Design Responsivo:** Layout adaptativo para Desktop, Tablets e Mobile.
- **Acessibilidade:** Navegação por teclado, foco visível e suporte a leitores de tela com atributos ARIA.

## Tecnologias e persistência

A aplicação usa Next.js 16 (App Router), TypeScript e Supabase. As rotas da API acessam o banco por meio dos repositórios em [src/repository](src/repository). O [repositório de produtos](src/repository/produtoRepository.ts) consulta a tabela `produtos` e preserva o registro ao desativá-lo.

## Preparar o projeto localmente

Com Git, npm e uma versão do Node.js com suporte a TypeScript nativo (o ambiente documentado usa Node 26), clone o projeto e instale as dependências. Os scripts de configuração local também utilizam Python 3.11 ou superior.

```bash
git clone https://github.com/JeffersonBragaa/Controle-de-estoque.git
cd Controle-de-estoque
npm ci
npm run local:test
```

Para configurar o Supabase, consulte o [guia de desenvolvimento local](docs/desenvolvimento-local.md) e o [modelo de configuração](config/local.env.example). A aplicação espera a API local em `http://127.0.0.1:54321`. A chave de serviço pertence ao ambiente privado do servidor.

A primeira fase do guia cobre a preparação e a verificação da configuração. Para testar o CRUD de ponta a ponta, é preciso ter o Supabase local inicializado, o esquema preparado e a chave de serviço desse ambiente. O guia lista o que falta para essa etapa.

## 📄 Licença

Este projeto está sob a licença MIT. Sinta-se livre para usá-lo e modificá-lo.
