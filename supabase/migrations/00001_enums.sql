-- Enums for CondoResolve domain

create type public.occurrence_category as enum (
  'manutencao',
  'limpeza',
  'barulho',
  'seguranca',
  'areas_comuns',
  'outros'
);

create type public.occurrence_status as enum (
  'aberto',
  'em_analise',
  'em_execucao',
  'resolvido',
  'cancelado'
);

create type public.actor_type as enum (
  'resident',
  'staff'
);

create type public.email_owner_type as enum (
  'resident',
  'staff'
);
