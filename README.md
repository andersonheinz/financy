# Financy 💰

Aplicação FullStack de gerenciamento financeiro desenvolvida como desafio prático, com foco em organização de finanças pessoais, autenticação de usuários e gerenciamento de transações e categorias.

O projeto permite criar uma conta, fazer login, cadastrar categorias, registrar transações financeiras, editar informações e visualizar um dashboard com resumo financeiro.

---

## 🚀 Tecnologias

### Backend

- Node.js + TypeScript
- GraphQL
- Apollo Server
- Express
- Prisma ORM
- SQLite
- JWT
- BcryptJS
- CORS
- Dotenv

### Frontend

- React + TypeScript
- Vite
- GraphQL
- Apollo Client
- React Router DOM
- Zustand
- TailwindCSS
- Radix UI
- Sonner
- Lucide React

---

## 📁 Estrutura do Projeto

```txt
financy/
├── backend/   # Backend GraphQL API
└── frontend/  # Frontend React SPA
```

---

## ⚙️ Como rodar o projeto

### 1. Clonar o repositório

```bash
git clone https://github.com/andersonheinz/financy.git
cd financy
```

---

# 🖥️ Backend (API)

## 📦 Instalação

```bash
cd backend
npm install
```

## 🔧 Variáveis de ambiente

Crie um arquivo `.env` na pasta `backend`:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="sua_chave_secreta"
```

Também existe o arquivo `.env.example` com as variáveis necessárias:

```env
DATABASE_URL=
JWT_SECRET=
```

## 🗄️ Banco de dados

Rodar as migrations e gerar o Prisma Client:

```bash
npx prisma migrate dev
npx prisma generate
```

Para abrir o Prisma Studio:

```bash
npx prisma studio
```

## ▶️ Rodar servidor

```bash
npm run dev
```

A API GraphQL ficará disponível em:

```txt
http://localhost:3333/graphql
```

---

## 📡 Funcionalidades da API

### Autenticação

- Criar conta
- Fazer login
- Consultar usuário autenticado
- Atualizar nome do usuário

### Categorias

- Criar categoria
- Listar categorias do usuário autenticado
- Editar categoria
- Deletar categoria

### Transações

- Criar transação
- Listar transações do usuário autenticado
- Editar transação
- Deletar transação

---

## 🔐 Segurança e regras de negócio

- O usuário só pode visualizar categorias e transações criadas por ele.
- O usuário só pode editar ou deletar suas próprias categorias e transações.
- Uma transação só pode ser vinculada a uma categoria pertencente ao usuário autenticado.
- Categorias com transações vinculadas não podem ser excluídas.
- Senhas são armazenadas com hash usando BcryptJS.
- Rotas protegidas usam autenticação via JWT.

---

# 🌐 Frontend (SPA)

## 📦 Instalação

```bash
cd frontend
npm install
```

## 🔧 Variáveis de ambiente

Crie um arquivo `.env` na pasta `frontend`:

```env
VITE_BACKEND_URL=http://localhost:3333/graphql
```

Também existe o arquivo `.env.example`:

```env
VITE_BACKEND_URL=
```

## ▶️ Rodar aplicação

```bash
npm run dev
```

A aplicação ficará disponível em:

```txt
http://localhost:5173
```

---

# ✨ Funcionalidades

- Criar conta
- Fazer login
- Persistir sessão com token JWT
- Visualizar dashboard financeiro
- Exibir saldo total
- Exibir receitas do mês
- Exibir despesas do mês
- Criar, editar e excluir categorias
- Criar, editar e excluir transações
- Filtrar transações
- Visualizar perfil do usuário
- Atualizar nome do usuário
- Sair da conta

---

# 🧩 Páginas

- `/login` — autenticação do usuário
- `/signup` — cadastro de novo usuário
- `/` — dashboard financeiro
- `/transactions` — gerenciamento de transações
- `/categories` — gerenciamento de categorias
- `/profile` — perfil do usuário

---

# 🧪 Scripts úteis

## Backend

```bash
npm run dev
npm run build
npm run start
npm run prisma:migrate
npm run prisma:generate
npm run prisma:studio
```

## Frontend

```bash
npm run dev
npm run build
npm run preview
```

---

# 📌 Observações

Este projeto foi desenvolvido como parte do desafio prático **Financy**, com os seguintes requisitos obrigatórios:

- TypeScript
- GraphQL
- Prisma
- SQLite
- React
- Vite
- Separação entre `backend` e `frontend`
- Arquivos `.env.example`
- Autenticação de usuário
- Gestão de categorias
- Gestão de transações
- Isolamento dos dados por usuário autenticado

---

# 📄 Licença

MIT
