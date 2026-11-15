-- Initial active staff member (Regra 7).
-- Local defaults for first access. Change in production before go-live.
-- Email: admin@condoresolve.local
-- Password: CondoResolve1!

create extension if not exists pgcrypto;

do $$
declare
  v_user_id uuid := gen_random_uuid();
  v_email text := 'admin@condoresolve.local';
  v_password text := 'CondoResolve1!';
  v_full_name text := 'Administrador Inicial';
  v_encrypted text;
  v_staff_id uuid;
begin
  if exists (
    select 1 from auth.users where lower(email) = lower(v_email)
  ) then
    return;
  end if;

  v_encrypted := crypt(v_password, gen_salt('bf'));

  insert into auth.users (
    id,
    instance_id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change
  ) values (
    v_user_id,
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    v_email,
    v_encrypted,
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', v_full_name),
    now(),
    now(),
    '',
    '',
    '',
    ''
  );

  insert into auth.identities (
    id,
    user_id,
    identity_data,
    provider,
    provider_id,
    last_sign_in_at,
    created_at,
    updated_at
  ) values (
    v_user_id,
    v_user_id,
    jsonb_build_object('sub', v_user_id::text, 'email', v_email),
    'email',
    v_user_id::text,
    now(),
    now(),
    now()
  );

  insert into public.staff (auth_user_id, full_name, email, is_active)
  values (v_user_id, v_full_name, v_email, true)
  returning id into v_staff_id;
end;
$$;
