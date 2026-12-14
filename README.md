# controle-alojamento-3bpm

Sistema web de controle de pessoas nos alojamentos (Feminino e Masculino) do 3º BPM.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Supabase (Postgres + Auth)
- Deploy na Vercel

## Rodando localmente

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Copie `.env.example` para `.env.local` e preencha com os dados do seu projeto Supabase:

   ```bash
   cp .env.example .env.local
   ```

3. Suba o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

4. Acesse http://localhost:3000

## Estrutura

- `src/app` – páginas e rotas
- `supabase/migrations` – migrations SQL do banco
