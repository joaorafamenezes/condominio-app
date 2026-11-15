# CondoResolve

Sistema web de um único condomínio para registrar e acompanhar ocorrências.

Documentação:

- [Visão do produto](docs/project-overview.md)
- [Arquitetura](docs/architecture.md)
- [PRD](docs/prd/condoresolve.md)
- [Design](docs/DESIGN.md)

## Stack

- Next.js 16 + TypeScript + Tailwind 4
- Supabase (Postgres, Auth da equipe, Storage de fotos)
- shadcn/ui + React Hook Form + Zod

## Setup

1. Copie `.env.example` para `.env` e preencha as chaves.
2. Aplique o banco a partir de `supabase/migrations/*.sql` (na ordem) e rode `supabase/seed.sql`.
3. Com a CLI local: `supabase start` (aplica migrations + seed).
4. `npm install` e `npm run dev`.

### Variáveis (`.env.example`)

| Variável                        | Uso                                     |
| ------------------------------- | --------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | URL do projeto Supabase                 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anon (browser/server com sessão)  |
| `SUPABASE_SERVICE_ROLE_KEY`     | Service role (somente servidor)         |
| `RESIDENT_SESSION_SECRET`       | Segredo JWT do portal (≥ 32 caracteres) |

Opcionais de seed/documentação: `INITIAL_STAFF_EMAIL`, `INITIAL_STAFF_PASSWORD`, `INITIAL_STAFF_NAME`.

### Funcionário inicial (seed)

- E-mail: `admin@condoresolve.local`
- Senha: `CondoResolve1!`

## Scripts

```bash
npm run dev
npm run build
npm run start
```

## Portas

| Path             | Função                                                 |
| ---------------- | ------------------------------------------------------ |
| `/`              | Página inicial (morador \| equipe)                     |
| `/equipe/entrar` | Login da equipe                                        |
| `/dashboard/*`   | Dashboard autenticado (ocorrências, moradores, equipe) |
| `/portal/entrar` | Entrada do morador por e-mail                          |
| `/portal/*`      | Portal do morador (lista, nova ocorrência, detalhe)    |
