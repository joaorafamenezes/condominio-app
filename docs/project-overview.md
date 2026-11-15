# CondoResolve — Product overview

> Last updated: 2026-11-14

Sistema web para **um único condomínio** registrar e acompanhar ocorrências. Há duas portas: portal do morador e dashboard da equipe.

## Portas

| Porta     | Quem                       | Como entra                     |
| --------- | -------------------------- | ------------------------------ |
| Portal    | Morador cadastrado e ativo | Só o e-mail (sem senha)        |
| Dashboard | Funcionário ativo          | E-mail + senha (Supabase Auth) |

Quem não está cadastrado não entra. Morador não usa o dashboard; funcionário não abre ocorrência pelo portal.

## O que o produto faz

1. Equipe cadastra e ativa/desativa **moradores** e **funcionários**.
2. Morador abre **ocorrência** (título, descrição, categoria, local, foto opcional).
3. Portal e dashboard listam ocorrências com filtro por status e categoria.
4. Morador e equipe comentam enquanto a ocorrência não estiver encerrada.
5. Só a equipe muda o status; a mudança exige **comentário obrigatório** (transparência na conversa).
6. **Resolvido** ou **Cancelado** encerra de forma irreversível: sem novos comentários e sem reabertura.

## Domínio

- **Morador** — nome, e-mail, unidade, telefone, ativo/inativo.
- **Staff** — ligado a `auth.users`; nome, e-mail, ativo/inativo; troca da própria senha.
- **Ocorrência** — imutável após criar (texto, local, foto); o que muda é o status.
- **Comentário** — morador ou staff, só em ocorrência aberta.
- **Histórico de status** — quem mudou e quando.

**Categorias:** Manutenção, Limpeza, Barulho, Segurança, Áreas comuns, Outros.

**Status:** Aberto → Em Análise → Em Execução → Resolvido | Cancelado.

## Docs relacionados

- Design: [DESIGN.md](./DESIGN.md)
- Arquitetura: [architecture.md](./architecture.md)
