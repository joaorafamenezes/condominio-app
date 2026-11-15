# CondoResolve — Architecture

> Last updated: 2026-11-15

## Stack

| Camada         | Tecnologia                                         |
| -------------- | -------------------------------------------------- |
| App            | Next.js 16.4 (App Router), React 19, TypeScript    |
| UI             | Tailwind 4, shadcn/ui, Radix, Sonner               |
| Forms          | React Hook Form + Zod                              |
| Backend data   | Supabase Postgres + Auth (staff) + Storage (fotos) |
| Sessão morador | Cookie JWT assinado (`jose`)                       |

Config relevante: `cacheComponents` e `partialPrefetching` em `next.config.ts`. Proxy de edge em `src/proxy.ts` (Next 16).

## Layout do código

```
src/
  app/                 # rotas App Router
    page.tsx           # escolha morador | equipe
    equipe/entrar/     # login staff
    dashboard/         # área staff (layout + requireStaff)
    portal/entrar/     # login morador
    portal/(app)/      # área morador
  components/          # UI compartilhada (ocorrências, dialogs, badges)
  lib/
    supabase/          # client / server / admin
    session/           # staff + resident
    occurrences/       # queries de lista/detalhe
    constants/         # status e categorias
  proxy.ts             # guardas de rota
supabase/migrations/   # schema + RLS + storage
```

Páginas seguem o padrão do projeto: `page.tsx` (Server) → `_components/` → `_actions/` e, quando necessário, `_data-access/`.

## Autenticação e autorização

### Staff

1. Login em `/equipe/entrar` valida row em `staff` ativa e chama `signInWithPassword`.
2. `src/proxy.ts` só trata sessão de equipe se `rpc('is_active_staff')` for true; auth sem staff ativo faz `signOut` (evita loop `/dashboard` ↔ `/equipe/entrar`).
3. `requireStaff()` nas páginas/actions confirma user + row `staff` ativa.

### Morador

1. Login em `/portal/entrar` busca resident ativo por e-mail e grava cookie `condoresolve_resident_session` (JWT HS256, ~30d).
2. Proxy exige cookie válido em `/portal/*` (exceto `/portal/entrar`).
3. Operações de portal usam **admin client** no servidor após validar a sessão (RLS é voltada a staff autenticado).

## Clientes Supabase

| Client                   | Uso                                                  |
| ------------------------ | ---------------------------------------------------- |
| `lib/supabase/client.ts` | Browser (raro)                                       |
| `lib/supabase/server.ts` | Server Components / actions com cookies do user      |
| `lib/supabase/admin.ts`  | Service role: cadastros, portal, lookups cross-table |

## Modelo de dados (migrations)

Ordem em `supabase/migrations/`:

| Arquivo | Conteúdo                                                             |
| ------- | -------------------------------------------------------------------- |
| `00001` | Enums: category, status, actor_type, email_owner_type                |
| `00002` | `residents`                                                          |
| `00003` | `staff` (+ regra do último ativo)                                    |
| `00004` | `email_registry` (e-mail único entre resident/staff)                 |
| `00005` | `occurrences` (+ foto path)                                          |
| `00006` | `comments` (bloqueio se status encerrado)                            |
| `00007` | `status_history`                                                     |
| `00008` | RLS + `is_active_staff()`                                            |
| `00009` | Storage bucket fotos de ocorrência                                   |
| `00010` | `comments.kind` (livre / mudança de status) + soft delete com rastro |

Seed: `supabase/seed.sql` cria o funcionário inicial.

## Fluxos principais

### Mudança de status (dashboard)

1. UI abre diálogo com transição atual → novo e comentário obrigatório (`StatusChangeDialog`).
2. Action grava **comentário** com `kind = mudanca_status` (ocorrência ainda aberta) e depois atualiza status + `status_history`.
3. Status `resolvido` / `cancelado` encerra; comentários novos, exclusão e nova mudança ficam bloqueados no banco/app.
4. Na conversa, comentários de status mostram o selo “Mudança de status” e não podem ser excluídos.

### Exclusão de comentário

1. Só comentário `kind = livre` e ativo, em ocorrência aberta.
2. Morador: só o próprio. Equipe: qualquer de morador + o próprio da equipe (não o de outro staff).
3. Soft delete: `body` limpo, `deleted_at` / `deleted_by` (`autor` | `equipe`); hard delete continua bloqueado.
4. A contagem “N comentários” na lista inclui itens soft-deleted.

### Foto

Upload para Storage no fluxo de nova ocorrência do portal; path em `occurrences.photo_path`.

## Rotas

| Path                          | Função                              |
| ----------------------------- | ----------------------------------- |
| `/`                           | Escolha de porta                    |
| `/equipe/entrar`              | Login staff                         |
| `/dashboard`                  | Redirect → `/dashboard/ocorrencias` |
| `/dashboard/ocorrencias`      | Lista + filtros                     |
| `/dashboard/ocorrencias/[id]` | Detalhe, status, comentários        |
| `/dashboard/moradores`        | CRUD operacional de moradores       |
| `/dashboard/equipe`           | Staff + troca da própria senha      |
| `/portal/entrar`              | Login morador                       |
| `/portal`                     | Lista de ocorrências                |
| `/portal/ocorrencias/nova`    | Abrir ocorrência                    |
| `/portal/ocorrencias/[id]`    | Detalhe + comentários               |

## Docs relacionados

- Produto: [project-overview.md](./project-overview.md)
- Onboarding: [../README.md](../README.md)
