-- Esquema SQL completo y actualizado para Supabase — Mujer Inmobiliaria & Asociadas
-- Seguro para re-ejecutar en proyectos existentes (rosjojbqsmnryvkujqwc).
-- Ejecutar en el SQL Editor de tu proyecto Supabase.

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. Cuentas de acceso privadas (Administración y Clientes)
-- ============================================================================
create table if not exists public.portal_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  full_name text not null,
  email text not null unique,
  whatsapp text not null default '',
  job_title text not null default '',
  bio text not null default '',
  avatar_url text not null default '',
  role text not null check (role in ('administradora', 'asesora', 'cliente')),
  password_hash text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.portal_users add column if not exists job_title text not null default '';
alter table public.portal_users add column if not exists bio text not null default '';
alter table public.portal_users add column if not exists avatar_url text not null default '';

-- ============================================================================
-- 2. Sesiones privadas verificadas en servidor
-- ============================================================================
create table if not exists public.portal_sessions (
  token text primary key,
  user_id uuid not null references public.portal_users(id) on delete cascade,
  role text not null check (role in ('administradora', 'asesora', 'cliente')),
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 3. Asesoras / Equipo comercial
-- ============================================================================
create table if not exists public.advisors (
  id text primary key,
  name text not null,
  role text not null,
  license text not null default '',
  email text not null,
  phone text not null default '',
  zone text not null default '',
  bio text not null default '',
  avatar_url text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.advisors add column if not exists zone text not null default '';
alter table public.advisors add column if not exists bio text not null default '';
alter table public.advisors add column if not exists avatar_url text not null default '';

-- ============================================================================
-- 4. Catálogo de inmuebles
-- ============================================================================
create table if not exists public.properties (
  id text primary key,
  folio text not null unique,
  title text not null,
  operation text not null check (operation in ('Venta', 'Renta', 'Terreno')),
  category text not null check (category in ('Residencial', 'Villa', 'Terreno', 'Corporativo')),
  state text not null,
  zone text not null,
  price_mxn numeric not null check (price_mxn >= 0),
  price_suffix text default '',
  area_land_m2 numeric not null default 0,
  area_const_m2 numeric not null default 0,
  bedrooms integer not null default 0,
  bathrooms numeric not null default 0,
  parking integer not null default 0,
  image text not null,
  gallery jsonb not null default '[]'::jsonb,
  status text not null default 'Disponible' check (status in ('Disponible', 'Apartada', 'Vendida', 'Rentada', 'Oculta')),
  featured boolean not null default false,
  legal_status text not null default '',
  advisor_id text not null,
  advisor_name text not null,
  advisor_role text not null,
  advisor_license text not null,
  highlights jsonb not null default '[]'::jsonb,
  description text not null default '',
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.properties drop constraint if exists properties_state_check;

-- ============================================================================
-- 4B. Traspasos de negocios y locales comerciales (módulo independiente)
-- ============================================================================
create table if not exists public.traspasos (
  id text primary key,
  folio text not null unique,
  title text not null,
  giro text not null,
  state text not null,
  zone text not null,
  confidential_location boolean not null default false,
  status text not null default 'Disponible' check (status in ('Disponible', 'Apartado', 'Traspasado', 'Oculto')),
  featured boolean not null default false,
  verified boolean not null default true,
  urgent boolean not null default false,
  document_verified boolean not null default true,
  price_mxn numeric not null check (price_mxn >= 0),
  monthly_rent_mxn numeric not null default 0,
  monthly_sales_mxn numeric not null default 0,
  monthly_net_profit_mxn numeric not null default 0,
  area_m2 numeric not null default 0,
  payback_months integer not null default 0,
  includes_inventory_summary text not null default '',
  employees_count integer not null default 0,
  business_age_years numeric not null default 0,
  operating_status text not null default 'En operación activa',
  lease_remaining_years numeric not null default 0,
  lease_renewal_guaranteed boolean not null default true,
  security_deposit_months numeric not null default 2,
  guarantee_requirement text not null default '',
  alcohol_license text not null default 'No requerida / No',
  trademark_impi text not null default '',
  company_rfc_clean text not null default '',
  sanitary_notice text not null default '',
  description text not null default '',
  transfer_reason text not null default '',
  inventory_items jsonb not null default '[]'::jsonb,
  image text not null,
  gallery jsonb not null default '[]'::jsonb,
  advisor_id text not null default '',
  advisor_name text not null default '',
  advisor_role text not null default '',
  advisor_license text not null default '',
  seller_label text not null default '',
  views_count integer not null default 0,
  published_at text not null default '',
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 5. Prospectos y solicitudes de visita (CRM)
-- ============================================================================
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  intent text not null,
  source text not null check (source in ('Contacto general', 'Ficha de propiedad', 'Ficha de traspaso')),
  property_id text null,
  property_title text null,
  property_folio text null,
  preferred_date text null,
  notes text not null default '',
  internal_notes text not null default '',
  advisor_id text null,
  assigned_advisor text not null default '',
  status text not null default 'Nuevo' check (status in ('Nuevo', 'Contactado', 'Visita agendada', 'En negociación', 'Cerrado', 'Archivado')),
  created_at timestamptz not null default now()
);

alter table public.leads add column if not exists advisor_id text null;
alter table public.leads drop constraint if exists leads_source_check;
alter table public.leads add constraint leads_source_check check (source in ('Contacto general', 'Ficha de propiedad', 'Ficha de traspaso'));

-- ============================================================================
-- 6. Contenidos editables del portal (CMS)
-- ============================================================================
create table if not exists public.site_content (
  id text primary key default 'main',
  content jsonb not null,
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 7. Agenda de visitas inmobiliarias
-- ============================================================================
create table if not exists public.appointments (
  id text primary key,
  title text not null,
  client_name text not null,
  client_phone text not null default '',
  client_email text not null default '',
  property_id text null,
  property_title text null,
  property_folio text null,
  item_type text not null default 'property',
  advisor_id text null,
  advisor_name text not null default '',
  visit_date text not null,
  start_time text not null,
  duration_minutes integer not null default 60,
  location text not null default '',
  notes text not null default '',
  status text not null default 'Programada' check (status in ('Programada', 'Confirmada', 'Completada', 'Cancelada')),
  reminder_minutes integer not null default 60,
  lead_id text null,
  created_at timestamptz not null default now()
);

alter table public.appointments add column if not exists item_type text not null default 'property';
alter table public.appointments add column if not exists advisor_id text null;
alter table public.appointments drop constraint if exists appointments_item_type_check;
alter table public.appointments add constraint appointments_item_type_check check (item_type in ('property', 'traspaso', 'general'));

-- ============================================================================
-- 8. Consignaciones públicas (Publica tu inmueble / Traspasa tu negocio)
-- ============================================================================
create table if not exists public.consignments (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('inmueble', 'traspaso')),
  owner_name text not null,
  email text not null,
  phone text not null,
  state text not null,
  zone text not null default '',
  title text not null,
  category_or_giro text not null default '',
  expected_price_mxn numeric not null default 0,
  description text not null default '',
  status text not null default 'Nueva' check (status in ('Nueva', 'En revisión', 'Aprobada', 'Descartada')),
  internal_notes text not null default '',
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 9. Expediente documental privado y NDA
-- ============================================================================
create table if not exists public.listing_documents (
  id text primary key,
  item_type text not null check (item_type in ('property', 'traspaso')),
  item_id text not null,
  item_folio text not null default '',
  doc_type text not null default 'Otro',
  file_name text not null,
  file_url text not null,
  is_confidential_nda boolean not null default true,
  verified boolean not null default false,
  uploaded_by text not null default '',
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 10. Bitácora de auditoría administrativa
-- ============================================================================
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_name text not null,
  actor_role text not null,
  action text not null,
  entity_type text not null,
  entity_label text not null default '',
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 11. Storage bucket opcional para imágenes públicas (portal-media)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('portal-media', 'portal-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read portal-media" on storage.objects;
create policy "Public read portal-media" on storage.objects
  for select using (bucket_id = 'portal-media');

-- ============================================================================
-- 12. Row Level Security (RLS)
-- ============================================================================
alter table public.portal_users enable row level security;
alter table public.portal_sessions enable row level security;
alter table public.advisors enable row level security;
alter table public.properties enable row level security;
alter table public.traspasos enable row level security;
alter table public.leads enable row level security;
alter table public.site_content enable row level security;
alter table public.appointments enable row level security;
alter table public.consignments enable row level security;
alter table public.listing_documents enable row level security;
alter table public.audit_logs enable row level security;

-- Limpieza idempotente de políticas previas
drop policy if exists "Public read properties" on public.properties;
drop policy if exists "Public read traspasos" on public.traspasos;
drop policy if exists "Public read advisors" on public.advisors;
drop policy if exists "Public read site_content" on public.site_content;
drop policy if exists "Public insert leads" on public.leads;
drop policy if exists "Authenticated manage properties" on public.properties;
drop policy if exists "Authenticated manage advisors" on public.advisors;
drop policy if exists "Authenticated manage leads" on public.leads;
drop policy if exists "Authenticated manage site_content" on public.site_content;

-- Lectura pública controlada
-- NOTA: Los traspasos se exponen públicamente vía RPC list_public_traspasos()
-- para ocultar en servidor la colonia/zona cuando confidential_location = true.
create policy "Public read properties" on public.properties
  for select using (status <> 'Oculta');

create policy "Public read advisors" on public.advisors
  for select using (active = true);

create policy "Public read site_content" on public.site_content
  for select using (true);

create policy "Public insert leads" on public.leads
  for insert with check (true);

-- Permisos de acceso API
grant usage on schema public to anon, authenticated;
grant select on public.properties, public.advisors, public.site_content to anon, authenticated;
revoke select on public.traspasos from anon, authenticated;
revoke select on public.leads, public.appointments, public.portal_users, public.portal_sessions, public.consignments, public.listing_documents, public.audit_logs from anon, authenticated;
grant insert on public.leads to anon, authenticated;

-- ============================================================================
-- 13. Funciones auxiliares internas
-- ============================================================================

create or replace function public.log_admin_action(
  p_token text,
  p_action text,
  p_entity_type text,
  p_entity_label text default ''
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_name text;
  v_role text;
begin
  select u.full_name, u.role
  into v_name, v_role
  from public.portal_sessions s
  join public.portal_users u on u.id = s.user_id
  where s.token = p_token
    and s.expires_at > now()
    and u.active = true
  limit 1;

  if v_name is not null then
    insert into public.audit_logs (actor_name, actor_role, action, entity_type, entity_label)
    values (v_name, v_role, p_action, p_entity_type, coalesce(p_entity_label, ''));
  end if;
exception when others then
  -- No bloquear operaciones si falla la bitácora
  null;
end;
$$;

revoke all on function public.log_admin_action(text, text, text, text) from public, anon, authenticated;

create or replace function public.require_admin_role(
  p_token text,
  p_require_super boolean default false
)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_role text;
begin
  select u.role
  into v_role
  from public.portal_sessions s
  join public.portal_users u on u.id = s.user_id
  where s.token = p_token
    and s.expires_at > now()
    and u.active = true;

  if v_role is null or v_role not in ('administradora', 'asesora') then
    raise exception 'Sesión no autorizada';
  end if;

  if p_require_super and v_role <> 'administradora' then
    raise exception 'Se requiere perfil de administradora';
  end if;

  return v_role;
end;
$$;

-- ============================================================================
-- 14. Autenticación y cuentas
-- ============================================================================

create or replace function public.create_admin_account(
  p_username text,
  p_full_name text,
  p_email text,
  p_password text,
  p_role text default 'administradora'
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_id uuid;
begin
  if p_role not in ('administradora', 'asesora') then
    raise exception 'Rol administrativo no válido';
  end if;

  insert into public.portal_users (username, full_name, email, whatsapp, role, password_hash)
  values (
    lower(trim(p_username)),
    trim(p_full_name),
    lower(trim(p_email)),
    '',
    p_role,
    crypt(p_password, gen_salt('bf', 10))
  )
  on conflict (username) do update
    set full_name = excluded.full_name,
        email = excluded.email,
        role = excluded.role,
        password_hash = excluded.password_hash,
        active = true
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.create_admin_account(text, text, text, text, text) from public, anon, authenticated;

create or replace function public.register_client_user(
  p_full_name text,
  p_email text,
  p_username text,
  p_password text,
  p_whatsapp text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_username text := lower(trim(p_username));
  v_email text := lower(trim(p_email));
  v_user_id uuid;
  v_token text;
begin
  if length(trim(p_full_name)) < 2 then
    return jsonb_build_object('ok', false, 'error', 'Ingresa tu nombre completo.');
  end if;
  if position('@' in v_email) <= 1 then
    return jsonb_build_object('ok', false, 'error', 'Ingresa un correo electrónico válido.');
  end if;
  if length(v_username) < 3 then
    return jsonb_build_object('ok', false, 'error', 'El usuario debe tener al menos 3 caracteres.');
  end if;
  if length(p_password) < 6 then
    return jsonb_build_object('ok', false, 'error', 'La contraseña debe tener al menos 6 caracteres.');
  end if;
  if length(regexp_replace(p_whatsapp, '\D', '', 'g')) < 8 then
    return jsonb_build_object('ok', false, 'error', 'Ingresa un número de WhatsApp válido.');
  end if;

  if exists (select 1 from public.portal_users where username = v_username or email = v_email) then
    return jsonb_build_object('ok', false, 'error', 'El usuario o correo electrónico ya se encuentra registrado.');
  end if;

  insert into public.portal_users (username, full_name, email, whatsapp, role, password_hash)
  values (
    v_username,
    trim(p_full_name),
    v_email,
    trim(p_whatsapp),
    'cliente',
    crypt(p_password, gen_salt('bf', 10))
  )
  returning id into v_user_id;

  v_token := encode(gen_random_bytes(32), 'hex');
  insert into public.portal_sessions (token, user_id, role)
  values (v_token, v_user_id, 'cliente');

  return jsonb_build_object(
    'ok', true,
    'token', v_token,
    'user', jsonb_build_object(
      'id', v_user_id,
      'username', v_username,
      'fullName', trim(p_full_name),
      'email', v_email,
      'whatsapp', trim(p_whatsapp),
      'role', 'cliente'
    )
  );
end;
$$;

create or replace function public.login_portal_user(
  p_username text,
  p_password text,
  p_expected_scope text default 'any'
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_identifier text := lower(trim(p_username));
  v_user public.portal_users%rowtype;
  v_token text;
begin
  select *
  into v_user
  from public.portal_users
  where (lower(username) = v_identifier or lower(email) = v_identifier)
    and active = true
  limit 1;

  if v_user.id is null or v_user.password_hash <> crypt(p_password, v_user.password_hash) then
    return jsonb_build_object('ok', false, 'error', 'Usuario o contraseña incorrectos.');
  end if;

  if p_expected_scope = 'admin' and v_user.role not in ('administradora', 'asesora') then
    return jsonb_build_object('ok', false, 'error', 'Usuario o contraseña incorrectos.');
  end if;

  if p_expected_scope = 'client' and v_user.role <> 'cliente' then
    return jsonb_build_object('ok', false, 'error', 'Usuario o contraseña incorrectos.');
  end if;

  delete from public.portal_sessions where expires_at <= now();

  v_token := encode(gen_random_bytes(32), 'hex');
  insert into public.portal_sessions (token, user_id, role)
  values (v_token, v_user.id, v_user.role);

  return jsonb_build_object(
    'ok', true,
    'token', v_token,
    'user', jsonb_build_object(
      'id', v_user.id,
      'username', v_user.username,
      'fullName', v_user.full_name,
      'email', v_user.email,
      'whatsapp', v_user.whatsapp,
      'jobTitle', v_user.job_title,
      'bio', v_user.bio,
      'avatarUrl', v_user.avatar_url,
      'role', v_user.role
    )
  );
end;
$$;

create or replace function public.logout_portal_user(p_token text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  delete from public.portal_sessions where token = p_token;
end;
$$;

create or replace function public.admin_update_own_profile(
  p_token text,
  p_full_name text,
  p_email text,
  p_whatsapp text default '',
  p_job_title text default '',
  p_bio text default '',
  p_avatar_url text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_user_id uuid;
  v_role text;
  v_old_email text;
  v_old_name text;
  v_email text := lower(trim(coalesce(p_email, '')));
  v_full_name text := trim(coalesce(p_full_name, ''));
  v_whatsapp text := trim(coalesce(p_whatsapp, ''));
  v_job_title text := trim(coalesce(p_job_title, ''));
  v_bio text := trim(coalesce(p_bio, ''));
  v_avatar text := trim(coalesce(p_avatar_url, ''));
  v_user public.portal_users%rowtype;
  v_adv record;
begin
  select s.user_id, u.role, lower(u.email), u.full_name
  into v_user_id, v_role, v_old_email, v_old_name
  from public.portal_sessions s
  join public.portal_users u on u.id = s.user_id
  where s.token = p_token
    and s.expires_at > now()
    and u.active = true;

  if v_user_id is null or v_role not in ('administradora', 'asesora') then
    return jsonb_build_object('ok', false, 'error', 'Sesión administrativa no autorizada.');
  end if;

  if length(v_full_name) < 2 then
    return jsonb_build_object('ok', false, 'error', 'Ingresa tu nombre completo.');
  end if;

  if position('@' in v_email) <= 1 then
    return jsonb_build_object('ok', false, 'error', 'Ingresa un correo electrónico válido.');
  end if;

  if exists (
    select 1
    from public.portal_users
    where lower(email) = v_email
      and id <> v_user_id
  ) then
    return jsonb_build_object('ok', false, 'error', 'Ese correo electrónico ya está en uso por otra cuenta.');
  end if;

  update public.portal_users
  set full_name = v_full_name,
      email = v_email,
      whatsapp = v_whatsapp,
      job_title = v_job_title,
      bio = v_bio,
      avatar_url = v_avatar
  where id = v_user_id
  returning * into v_user;

  -- Sincroniza automáticamente con el directorio de asesoras y registros vinculados
  for v_adv in
    update public.advisors
    set name = v_full_name,
        email = v_email,
        role = case when v_job_title <> '' then v_job_title else role end,
        phone = case when v_whatsapp <> '' then v_whatsapp else phone end,
        bio = case when v_bio <> '' then v_bio else bio end,
        avatar_url = v_avatar
    where lower(email) = v_old_email or lower(email) = v_email
    returning id, role, license
  loop
    update public.properties
    set advisor_name = v_full_name,
        advisor_role = v_adv.role,
        advisor_license = v_adv.license,
        updated_at = now()
    where advisor_id = v_adv.id;

    update public.traspasos
    set advisor_name = v_full_name,
        advisor_role = v_adv.role,
        advisor_license = v_adv.license,
        updated_at = now()
    where advisor_id = v_adv.id;

    update public.leads
    set assigned_advisor = v_full_name,
        advisor_id = v_adv.id
    where advisor_id = v_adv.id or assigned_advisor = v_old_name;

    update public.appointments
    set advisor_name = v_full_name,
        advisor_id = v_adv.id
    where advisor_id = v_adv.id or advisor_name = v_old_name;
  end loop;

  perform public.log_admin_action(p_token, 'Actualizó su perfil', 'Perfil', v_full_name);

  return jsonb_build_object(
    'ok', true,
    'user', jsonb_build_object(
      'id', v_user.id,
      'username', v_user.username,
      'fullName', v_user.full_name,
      'email', v_user.email,
      'whatsapp', v_user.whatsapp,
      'jobTitle', v_user.job_title,
      'bio', v_user.bio,
      'avatarUrl', v_user.avatar_url,
      'role', v_user.role
    )
  );
end;
$$;

create or replace function public.admin_change_own_password(
  p_token text,
  p_current_password text,
  p_new_password text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_user public.portal_users%rowtype;
begin
  select u.*
  into v_user
  from public.portal_sessions s
  join public.portal_users u on u.id = s.user_id
  where s.token = p_token
    and s.expires_at > now()
    and u.active = true;

  if v_user.id is null or v_user.role not in ('administradora', 'asesora') then
    return jsonb_build_object('ok', false, 'error', 'Sesión administrativa no autorizada.');
  end if;

  if v_user.password_hash <> crypt(coalesce(p_current_password, ''), v_user.password_hash) then
    return jsonb_build_object('ok', false, 'error', 'La contraseña actual es incorrecta.');
  end if;

  if length(coalesce(p_new_password, '')) < 8 then
    return jsonb_build_object('ok', false, 'error', 'La nueva contraseña debe tener al menos 8 caracteres.');
  end if;

  update public.portal_users
  set password_hash = crypt(p_new_password, gen_salt('bf', 10))
  where id = v_user.id;

  perform public.log_admin_action(p_token, 'Cambió su contraseña', 'Seguridad', v_user.username);

  return jsonb_build_object('ok', true);
end;
$$;

-- Gestión de Usuarios y Accesos (Solo administradora)
create or replace function public.admin_list_portal_users(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, true);
  return coalesce(
    (
      select jsonb_agg(
        jsonb_build_object(
          'id', u.id,
          'username', u.username,
          'fullName', u.full_name,
          'email', u.email,
          'whatsapp', u.whatsapp,
          'jobTitle', u.job_title,
          'bio', u.bio,
          'avatarUrl', u.avatar_url,
          'role', u.role,
          'active', u.active,
          'createdAt', u.created_at
        )
        order by u.created_at desc
      )
      from public.portal_users u
    ),
    '[]'::jsonb
  );
end;
$$;

create or replace function public.admin_upsert_portal_user(p_token text, p_item jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_id uuid;
  v_existing_id uuid;
  v_username text := lower(trim(coalesce(p_item->>'username', '')));
  v_full_name text := trim(coalesce(p_item->>'fullName', ''));
  v_email text := lower(trim(coalesce(p_item->>'email', '')));
  v_whatsapp text := trim(coalesce(p_item->>'whatsapp', ''));
  v_job_title text := trim(coalesce(p_item->>'jobTitle', ''));
  v_role text := coalesce(p_item->>'role', 'asesora');
  v_active boolean := coalesce((p_item->>'active')::boolean, true);
  v_password text := coalesce(p_item->>'password', '');
begin
  perform public.require_admin_role(p_token, true);

  if v_role not in ('administradora', 'asesora', 'cliente') then
    return jsonb_build_object('ok', false, 'error', 'Rol no válido.');
  end if;
  if length(v_username) < 3 then
    return jsonb_build_object('ok', false, 'error', 'El usuario debe tener al menos 3 caracteres.');
  end if;
  if length(v_full_name) < 2 then
    return jsonb_build_object('ok', false, 'error', 'Ingresa el nombre completo.');
  end if;
  if position('@' in v_email) <= 1 then
    return jsonb_build_object('ok', false, 'error', 'Ingresa un correo electrónico válido.');
  end if;

  if nullif(p_item->>'id', '') is not null then
    v_existing_id := (p_item->>'id')::uuid;
  end if;

  if v_existing_id is not null then
    if exists (
      select 1 from public.portal_users
      where (lower(username) = v_username or lower(email) = v_email)
        and id <> v_existing_id
    ) then
      return jsonb_build_object('ok', false, 'error', 'El usuario o correo ya pertenece a otra cuenta.');
    end if;

    if length(v_password) > 0 and length(v_password) < 8 then
      return jsonb_build_object('ok', false, 'error', 'La nueva contraseña debe tener al menos 8 caracteres.');
    end if;

    update public.portal_users
    set username = v_username,
        full_name = v_full_name,
        email = v_email,
        whatsapp = v_whatsapp,
        job_title = v_job_title,
        role = v_role,
        active = v_active,
        password_hash = case when length(v_password) >= 8 then crypt(v_password, gen_salt('bf', 10)) else password_hash end
    where id = v_existing_id
    returning id into v_id;

    perform public.log_admin_action(p_token, 'Editó cuenta de usuario', 'Usuario', v_username);
  else
    if length(v_password) < 8 then
      return jsonb_build_object('ok', false, 'error', 'La contraseña inicial debe tener al menos 8 caracteres.');
    end if;
    if exists (
      select 1 from public.portal_users where lower(username) = v_username or lower(email) = v_email
    ) then
      return jsonb_build_object('ok', false, 'error', 'Ya existe una cuenta con ese usuario o correo.');
    end if;

    insert into public.portal_users (username, full_name, email, whatsapp, job_title, role, password_hash, active)
    values (
      v_username,
      v_full_name,
      v_email,
      v_whatsapp,
      v_job_title,
      v_role,
      crypt(v_password, gen_salt('bf', 10)),
      v_active
    )
    returning id into v_id;

    perform public.log_admin_action(p_token, 'Creó cuenta de usuario', 'Usuario', v_username);
  end if;

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

create or replace function public.admin_delete_portal_user(p_token text, p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_self_id uuid;
  v_target_username text;
begin
  perform public.require_admin_role(p_token, true);

  select s.user_id into v_self_id
  from public.portal_sessions s
  where s.token = p_token;

  if v_self_id = p_id then
    return jsonb_build_object('ok', false, 'error', 'No puedes eliminar tu propia cuenta activa.');
  end if;

  select username into v_target_username from public.portal_users where id = p_id;
  delete from public.portal_users where id = p_id;

  perform public.log_admin_action(p_token, 'Eliminó cuenta de usuario', 'Usuario', coalesce(v_target_username, p_id::text));
  return jsonb_build_object('ok', true);
end;
$$;

-- ============================================================================
-- 15. Inmuebles
-- ============================================================================

create or replace function public.admin_list_properties(p_token text)
returns setof public.properties
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, false);
  return query select * from public.properties order by featured desc, updated_at desc;
end;
$$;

create or replace function public.admin_upsert_property(p_token text, p_item jsonb)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, false);

  insert into public.properties (
    id, folio, title, operation, category, state, zone,
    price_mxn, price_suffix, area_land_m2, area_const_m2,
    bedrooms, bathrooms, parking, image, gallery, status,
    featured, legal_status, advisor_id, advisor_name,
    advisor_role, advisor_license, highlights, description, updated_at
  )
  values (
    p_item->>'id',
    p_item->>'folio',
    p_item->>'title',
    p_item->>'operation',
    p_item->>'category',
    p_item->>'state',
    p_item->>'zone',
    (p_item->>'price_mxn')::numeric,
    coalesce(p_item->>'price_suffix', ''),
    coalesce((p_item->>'area_land_m2')::numeric, 0),
    coalesce((p_item->>'area_const_m2')::numeric, 0),
    coalesce((p_item->>'bedrooms')::integer, 0),
    coalesce((p_item->>'bathrooms')::numeric, 0),
    coalesce((p_item->>'parking')::integer, 0),
    p_item->>'image',
    coalesce(p_item->'gallery', '[]'::jsonb),
    coalesce(p_item->>'status', 'Disponible'),
    coalesce((p_item->>'featured')::boolean, false),
    coalesce(p_item->>'legal_status', ''),
    coalesce(p_item->>'advisor_id', ''),
    coalesce(p_item->>'advisor_name', ''),
    coalesce(p_item->>'advisor_role', ''),
    coalesce(p_item->>'advisor_license', ''),
    coalesce(p_item->'highlights', '[]'::jsonb),
    coalesce(p_item->>'description', ''),
    now()
  )
  on conflict (id) do update set
    folio = excluded.folio,
    title = excluded.title,
    operation = excluded.operation,
    category = excluded.category,
    state = excluded.state,
    zone = excluded.zone,
    price_mxn = excluded.price_mxn,
    price_suffix = excluded.price_suffix,
    area_land_m2 = excluded.area_land_m2,
    area_const_m2 = excluded.area_const_m2,
    bedrooms = excluded.bedrooms,
    bathrooms = excluded.bathrooms,
    parking = excluded.parking,
    image = excluded.image,
    gallery = excluded.gallery,
    status = excluded.status,
    featured = excluded.featured,
    legal_status = excluded.legal_status,
    advisor_id = excluded.advisor_id,
    advisor_name = excluded.advisor_name,
    advisor_role = excluded.advisor_role,
    advisor_license = excluded.advisor_license,
    highlights = excluded.highlights,
    description = excluded.description,
    updated_at = now();

  perform public.log_admin_action(p_token, 'Guardó inmueble', 'Inmueble', coalesce(p_item->>'folio', p_item->>'title'));
end;
$$;

create or replace function public.admin_delete_property(p_token text, p_id text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_folio text;
begin
  perform public.require_admin_role(p_token, true);
  select folio into v_folio from public.properties where id = p_id;
  delete from public.listing_documents where item_type = 'property' and item_id = p_id;
  delete from public.properties where id = p_id;
  perform public.log_admin_action(p_token, 'Eliminó inmueble', 'Inmueble', coalesce(v_folio, p_id));
end;
$$;

-- ============================================================================
-- 16. Traspasos comerciales (lectura pública con confidencialidad en servidor)
-- ============================================================================

create or replace function public.list_public_traspasos()
returns setof public.traspasos
language sql
security definer
set search_path = public, extensions
as $$
  select
    id, folio, title, giro, state,
    case when confidential_location then 'Ubicación confidencial' else zone end as zone,
    confidential_location, status, featured, verified, urgent, document_verified,
    price_mxn, monthly_rent_mxn, monthly_sales_mxn, monthly_net_profit_mxn,
    area_m2, payback_months, includes_inventory_summary, employees_count,
    business_age_years, operating_status, lease_remaining_years,
    lease_renewal_guaranteed, security_deposit_months, guarantee_requirement,
    alcohol_license, trademark_impi, company_rfc_clean, sanitary_notice,
    description, transfer_reason, inventory_items, image, gallery,
    advisor_id, advisor_name, advisor_role, advisor_license, seller_label,
    views_count, published_at, updated_at, created_at
  from public.traspasos
  where status <> 'Oculto'
  order by featured desc, updated_at desc;
$$;

create or replace function public.admin_list_traspasos(p_token text)
returns setof public.traspasos
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, false);
  return query select * from public.traspasos order by featured desc, updated_at desc;
end;
$$;

create or replace function public.admin_upsert_traspaso(p_token text, p_item jsonb)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, false);

  insert into public.traspasos (
    id, folio, title, giro, state, zone, confidential_location, status,
    featured, verified, urgent, document_verified,
    price_mxn, monthly_rent_mxn, monthly_sales_mxn, monthly_net_profit_mxn,
    area_m2, payback_months, includes_inventory_summary,
    employees_count, business_age_years, operating_status,
    lease_remaining_years, lease_renewal_guaranteed, security_deposit_months, guarantee_requirement,
    alcohol_license, trademark_impi, company_rfc_clean, sanitary_notice,
    description, transfer_reason, inventory_items, image, gallery,
    advisor_id, advisor_name, advisor_role, advisor_license, seller_label,
    views_count, published_at, updated_at
  )
  values (
    p_item->>'id',
    p_item->>'folio',
    p_item->>'title',
    p_item->>'giro',
    p_item->>'state',
    p_item->>'zone',
    coalesce((p_item->>'confidential_location')::boolean, false),
    coalesce(p_item->>'status', 'Disponible'),
    coalesce((p_item->>'featured')::boolean, false),
    coalesce((p_item->>'verified')::boolean, true),
    coalesce((p_item->>'urgent')::boolean, false),
    coalesce((p_item->>'document_verified')::boolean, true),
    coalesce((p_item->>'price_mxn')::numeric, 0),
    coalesce((p_item->>'monthly_rent_mxn')::numeric, 0),
    coalesce((p_item->>'monthly_sales_mxn')::numeric, 0),
    coalesce((p_item->>'monthly_net_profit_mxn')::numeric, 0),
    coalesce((p_item->>'area_m2')::numeric, 0),
    coalesce((p_item->>'payback_months')::integer, 0),
    coalesce(p_item->>'includes_inventory_summary', ''),
    coalesce((p_item->>'employees_count')::integer, 0),
    coalesce((p_item->>'business_age_years')::numeric, 0),
    coalesce(p_item->>'operating_status', 'En operación activa'),
    coalesce((p_item->>'lease_remaining_years')::numeric, 0),
    coalesce((p_item->>'lease_renewal_guaranteed')::boolean, true),
    coalesce((p_item->>'security_deposit_months')::numeric, 2),
    coalesce(p_item->>'guarantee_requirement', ''),
    coalesce(p_item->>'alcohol_license', 'No requerida / No'),
    coalesce(p_item->>'trademark_impi', ''),
    coalesce(p_item->>'company_rfc_clean', ''),
    coalesce(p_item->>'sanitary_notice', ''),
    coalesce(p_item->>'description', ''),
    coalesce(p_item->>'transfer_reason', ''),
    coalesce(p_item->'inventory_items', '[]'::jsonb),
    p_item->>'image',
    coalesce(p_item->'gallery', '[]'::jsonb),
    coalesce(p_item->>'advisor_id', ''),
    coalesce(p_item->>'advisor_name', ''),
    coalesce(p_item->>'advisor_role', ''),
    coalesce(p_item->>'advisor_license', ''),
    coalesce(p_item->>'seller_label', ''),
    coalesce((p_item->>'views_count')::integer, 0),
    coalesce(p_item->>'published_at', to_char(now(), 'YYYY-MM-DD')),
    now()
  )
  on conflict (id) do update set
    folio = excluded.folio,
    title = excluded.title,
    giro = excluded.giro,
    state = excluded.state,
    zone = excluded.zone,
    confidential_location = excluded.confidential_location,
    status = excluded.status,
    featured = excluded.featured,
    verified = excluded.verified,
    urgent = excluded.urgent,
    document_verified = excluded.document_verified,
    price_mxn = excluded.price_mxn,
    monthly_rent_mxn = excluded.monthly_rent_mxn,
    monthly_sales_mxn = excluded.monthly_sales_mxn,
    monthly_net_profit_mxn = excluded.monthly_net_profit_mxn,
    area_m2 = excluded.area_m2,
    payback_months = excluded.payback_months,
    includes_inventory_summary = excluded.includes_inventory_summary,
    employees_count = excluded.employees_count,
    business_age_years = excluded.business_age_years,
    operating_status = excluded.operating_status,
    lease_remaining_years = excluded.lease_remaining_years,
    lease_renewal_guaranteed = excluded.lease_renewal_guaranteed,
    security_deposit_months = excluded.security_deposit_months,
    guarantee_requirement = excluded.guarantee_requirement,
    alcohol_license = excluded.alcohol_license,
    trademark_impi = excluded.trademark_impi,
    company_rfc_clean = excluded.company_rfc_clean,
    sanitary_notice = excluded.sanitary_notice,
    description = excluded.description,
    transfer_reason = excluded.transfer_reason,
    inventory_items = excluded.inventory_items,
    image = excluded.image,
    gallery = excluded.gallery,
    advisor_id = excluded.advisor_id,
    advisor_name = excluded.advisor_name,
    advisor_role = excluded.advisor_role,
    advisor_license = excluded.advisor_license,
    seller_label = excluded.seller_label,
    views_count = excluded.views_count,
    published_at = excluded.published_at,
    updated_at = now();

  perform public.log_admin_action(p_token, 'Guardó traspaso', 'Traspaso', coalesce(p_item->>'folio', p_item->>'title'));
end;
$$;

create or replace function public.admin_delete_traspaso(p_token text, p_id text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_folio text;
begin
  perform public.require_admin_role(p_token, true);
  select folio into v_folio from public.traspasos where id = p_id;
  delete from public.listing_documents where item_type = 'traspaso' and item_id = p_id;
  delete from public.traspasos where id = p_id;
  perform public.log_admin_action(p_token, 'Eliminó traspaso', 'Traspaso', coalesce(v_folio, p_id));
end;
$$;

create or replace function public.increment_traspaso_views(p_id text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  update public.traspasos
  set views_count = coalesce(views_count, 0) + 1
  where id = p_id
    and status <> 'Oculto';
end;
$$;

-- ============================================================================
-- 17. Asesoras
-- ============================================================================

create or replace function public.admin_list_advisors(p_token text)
returns setof public.advisors
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, false);
  return query select * from public.advisors order by name asc;
end;
$$;

create or replace function public.admin_upsert_advisor(p_token text, p_item jsonb)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_id text := p_item->>'id';
  v_new_name text := p_item->>'name';
  v_old_name text;
begin
  perform public.require_admin_role(p_token, true);

  select name into v_old_name from public.advisors where id = v_id;

  insert into public.advisors (id, name, role, license, email, phone, zone, bio, avatar_url, active)
  values (
    v_id,
    v_new_name,
    p_item->>'role',
    coalesce(p_item->>'license', ''),
    p_item->>'email',
    coalesce(p_item->>'phone', ''),
    coalesce(p_item->>'zone', ''),
    coalesce(p_item->>'bio', ''),
    coalesce(p_item->>'avatar_url', ''),
    coalesce((p_item->>'active')::boolean, true)
  )
  on conflict (id) do update set
    name = excluded.name,
    role = excluded.role,
    license = excluded.license,
    email = excluded.email,
    phone = excluded.phone,
    zone = excluded.zone,
    bio = excluded.bio,
    avatar_url = excluded.avatar_url,
    active = excluded.active;

  -- Propaga cambios de la asesora hacia inmuebles, traspasos, prospectos y agenda
  update public.properties
  set advisor_name = v_new_name,
      advisor_role = p_item->>'role',
      advisor_license = coalesce(p_item->>'license', ''),
      updated_at = now()
  where advisor_id = v_id;

  update public.traspasos
  set advisor_name = v_new_name,
      advisor_role = p_item->>'role',
      advisor_license = coalesce(p_item->>'license', ''),
      updated_at = now()
  where advisor_id = v_id;

  update public.leads
  set assigned_advisor = v_new_name,
      advisor_id = v_id
  where advisor_id = v_id or (v_old_name is not null and assigned_advisor = v_old_name);

  update public.appointments
  set advisor_name = v_new_name,
      advisor_id = v_id
  where advisor_id = v_id or (v_old_name is not null and advisor_name = v_old_name);

  perform public.log_admin_action(p_token, 'Guardó asesora', 'Asesora', v_new_name);
end;
$$;

create or replace function public.admin_delete_advisor(
  p_token text,
  p_id text,
  p_reassign_to_id text default null
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_old_name text;
  v_target public.advisors%rowtype;
begin
  perform public.require_admin_role(p_token, true);
  select name into v_old_name from public.advisors where id = p_id;

  if p_reassign_to_id is not null and p_reassign_to_id <> '' and p_reassign_to_id <> p_id then
    select * into v_target from public.advisors where id = p_reassign_to_id;
    if v_target.id is not null then
      update public.properties
      set advisor_id = v_target.id,
          advisor_name = v_target.name,
          advisor_role = v_target.role,
          advisor_license = v_target.license,
          updated_at = now()
      where advisor_id = p_id;

      update public.traspasos
      set advisor_id = v_target.id,
          advisor_name = v_target.name,
          advisor_role = v_target.role,
          advisor_license = v_target.license,
          updated_at = now()
      where advisor_id = p_id;

      update public.leads
      set advisor_id = v_target.id,
          assigned_advisor = v_target.name
      where advisor_id = p_id or (v_old_name is not null and assigned_advisor = v_old_name);

      update public.appointments
      set advisor_id = v_target.id,
          advisor_name = v_target.name
      where advisor_id = p_id or (v_old_name is not null and advisor_name = v_old_name);
    end if;
  end if;

  delete from public.advisors where id = p_id;
  perform public.log_admin_action(p_token, 'Eliminó asesora', 'Asesora', coalesce(v_old_name, p_id));
end;
$$;

-- ============================================================================
-- 18. Prospectos (CRM)
-- ============================================================================

create or replace function public.submit_public_lead(p_item jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_name text := trim(coalesce(p_item->>'name', ''));
  v_email text := trim(coalesce(p_item->>'email', ''));
  v_phone text := trim(coalesce(p_item->>'phone', ''));
  v_source text := trim(coalesce(p_item->>'source', 'Contacto general'));
  v_id uuid;
  v_created_at timestamptz;
begin
  if length(v_name) < 2 then
    return jsonb_build_object('ok', false, 'error', 'Ingresa tu nombre completo.');
  end if;
  if position('@' in v_email) <= 1 then
    return jsonb_build_object('ok', false, 'error', 'Ingresa un correo electrónico válido.');
  end if;
  if length(regexp_replace(v_phone, '\D', '', 'g')) < 8 then
    return jsonb_build_object('ok', false, 'error', 'Ingresa un teléfono válido de al menos 8 dígitos.');
  end if;
  if v_source not in ('Contacto general', 'Ficha de propiedad', 'Ficha de traspaso') then
    v_source := 'Contacto general';
  end if;

  insert into public.leads (
    name, email, phone, intent, source,
    property_id, property_title, property_folio,
    preferred_date, notes, internal_notes, advisor_id, assigned_advisor, status
  )
  values (
    v_name,
    v_email,
    v_phone,
    coalesce(nullif(trim(p_item->>'intent'), ''), 'Asesoría general'),
    v_source,
    nullif(trim(coalesce(p_item->>'property_id', '')), ''),
    nullif(trim(coalesce(p_item->>'property_title', '')), ''),
    nullif(trim(coalesce(p_item->>'property_folio', '')), ''),
    nullif(trim(coalesce(p_item->>'preferred_date', '')), ''),
    coalesce(p_item->>'notes', ''),
    '',
    nullif(trim(coalesce(p_item->>'advisor_id', '')), ''),
    coalesce(p_item->>'assigned_advisor', ''),
    'Nuevo'
  )
  returning id, created_at into v_id, v_created_at;

  return jsonb_build_object(
    'ok', true,
    'id', v_id,
    'created_at', v_created_at
  );
end;
$$;

create or replace function public.admin_list_leads(p_token text)
returns setof public.leads
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, false);
  return query select * from public.leads order by created_at desc;
end;
$$;

create or replace function public.admin_update_lead(
  p_token text,
  p_id uuid,
  p_status text,
  p_internal_notes text,
  p_assigned_advisor text,
  p_advisor_id text default null
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, false);

  update public.leads
  set status = p_status,
      internal_notes = coalesce(p_internal_notes, ''),
      assigned_advisor = coalesce(p_assigned_advisor, ''),
      advisor_id = coalesce(nullif(p_advisor_id, ''), advisor_id)
  where id = p_id;
end;
$$;

create or replace function public.admin_delete_lead(p_token text, p_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_name text;
begin
  perform public.require_admin_role(p_token, true);
  select name into v_name from public.leads where id = p_id;
  delete from public.leads where id = p_id;
  perform public.log_admin_action(p_token, 'Eliminó prospecto', 'Prospecto', coalesce(v_name, p_id::text));
end;
$$;

-- ============================================================================
-- 19. Contenidos del portal (CMS)
-- ============================================================================

create or replace function public.admin_save_site_content(p_token text, p_content jsonb)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, false);

  insert into public.site_content (id, content, updated_at)
  values ('main', p_content, now())
  on conflict (id) do update set
    content = excluded.content,
    updated_at = now();

  perform public.log_admin_action(p_token, 'Actualizó contenidos del portal', 'CMS', 'main');
end;
$$;

-- ============================================================================
-- 20. Agenda de visitas (auto-actualiza el prospecto vinculado)
-- ============================================================================

create or replace function public.admin_list_appointments(p_token text)
returns setof public.appointments
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, false);
  return query select * from public.appointments order by visit_date asc, start_time asc;
end;
$$;

create or replace function public.admin_upsert_appointment(p_token text, p_item jsonb)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_lead_id text := nullif(trim(coalesce(p_item->>'lead_id', '')), '');
  v_status text := coalesce(p_item->>'status', 'Programada');
begin
  perform public.require_admin_role(p_token, false);

  insert into public.appointments (
    id, title, client_name, client_phone, client_email,
    property_id, property_title, property_folio, item_type, advisor_id, advisor_name,
    visit_date, start_time, duration_minutes, location,
    notes, status, reminder_minutes, lead_id
  )
  values (
    p_item->>'id',
    p_item->>'title',
    p_item->>'client_name',
    coalesce(p_item->>'client_phone', ''),
    coalesce(p_item->>'client_email', ''),
    nullif(p_item->>'property_id', ''),
    nullif(p_item->>'property_title', ''),
    nullif(p_item->>'property_folio', ''),
    case
      when coalesce(p_item->>'item_type', '') in ('property', 'traspaso', 'general')
        then p_item->>'item_type'
      else 'property'
    end,
    nullif(p_item->>'advisor_id', ''),
    coalesce(p_item->>'advisor_name', ''),
    p_item->>'visit_date',
    p_item->>'start_time',
    coalesce((p_item->>'duration_minutes')::integer, 60),
    coalesce(p_item->>'location', ''),
    coalesce(p_item->>'notes', ''),
    v_status,
    coalesce((p_item->>'reminder_minutes')::integer, 60),
    v_lead_id
  )
  on conflict (id) do update set
    title = excluded.title,
    client_name = excluded.client_name,
    client_phone = excluded.client_phone,
    client_email = excluded.client_email,
    property_id = excluded.property_id,
    property_title = excluded.property_title,
    property_folio = excluded.property_folio,
    item_type = excluded.item_type,
    advisor_id = excluded.advisor_id,
    advisor_name = excluded.advisor_name,
    visit_date = excluded.visit_date,
    start_time = excluded.start_time,
    duration_minutes = excluded.duration_minutes,
    location = excluded.location,
    notes = excluded.notes,
    status = excluded.status,
    reminder_minutes = excluded.reminder_minutes,
    lead_id = excluded.lead_id;

  -- Sincronización automática CRM ↔ Agenda
  if v_lead_id is not null
     and v_lead_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
     and v_status in ('Programada', 'Confirmada') then
    update public.leads
    set status = 'Visita agendada'
    where id = v_lead_id::uuid
      and status in ('Nuevo', 'Contactado');
  end if;

  perform public.log_admin_action(p_token, 'Agendó/actualizó visita', 'Agenda', p_item->>'title');
end;
$$;

create or replace function public.admin_delete_appointment(p_token text, p_id text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_title text;
begin
  perform public.require_admin_role(p_token, true);
  select title into v_title from public.appointments where id = p_id;
  delete from public.appointments where id = p_id;
  perform public.log_admin_action(p_token, 'Eliminó cita', 'Agenda', coalesce(v_title, p_id));
end;
$$;

-- ============================================================================
-- 21. Consignaciones públicas (Propietarios / Dueños de negocios)
-- ============================================================================

create or replace function public.submit_public_consignment(p_item jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_type text := lower(trim(coalesce(p_item->>'type', 'inmueble')));
  v_name text := trim(coalesce(p_item->>'owner_name', ''));
  v_email text := trim(coalesce(p_item->>'email', ''));
  v_phone text := trim(coalesce(p_item->>'phone', ''));
  v_title text := trim(coalesce(p_item->>'title', ''));
  v_state text := trim(coalesce(p_item->>'state', ''));
  v_id uuid;
  v_created_at timestamptz;
begin
  if v_type not in ('inmueble', 'traspaso') then
    v_type := 'inmueble';
  end if;
  if length(v_name) < 2 then
    return jsonb_build_object('ok', false, 'error', 'Ingresa tu nombre completo.');
  end if;
  if position('@' in v_email) <= 1 then
    return jsonb_build_object('ok', false, 'error', 'Ingresa un correo electrónico válido.');
  end if;
  if length(regexp_replace(v_phone, '\D', '', 'g')) < 8 then
    return jsonb_build_object('ok', false, 'error', 'Ingresa un teléfono válido.');
  end if;
  if length(v_title) < 3 then
    return jsonb_build_object('ok', false, 'error', 'Describe brevemente tu inmueble o negocio.');
  end if;
  if length(v_state) < 2 then
    return jsonb_build_object('ok', false, 'error', 'Selecciona el estado o plaza.');
  end if;

  insert into public.consignments (
    type, owner_name, email, phone, state, zone, title,
    category_or_giro, expected_price_mxn, description, status
  )
  values (
    v_type,
    v_name,
    v_email,
    v_phone,
    v_state,
    trim(coalesce(p_item->>'zone', '')),
    v_title,
    trim(coalesce(p_item->>'category_or_giro', '')),
    greatest(0, coalesce((p_item->>'expected_price_mxn')::numeric, 0)),
    trim(coalesce(p_item->>'description', '')),
    'Nueva'
  )
  returning id, created_at into v_id, v_created_at;

  return jsonb_build_object('ok', true, 'id', v_id, 'created_at', v_created_at);
end;
$$;

create or replace function public.admin_list_consignments(p_token text)
returns setof public.consignments
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, false);
  return query select * from public.consignments order by created_at desc;
end;
$$;

create or replace function public.admin_update_consignment(
  p_token text,
  p_id uuid,
  p_status text,
  p_internal_notes text
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, false);
  update public.consignments
  set status = p_status,
      internal_notes = coalesce(p_internal_notes, '')
  where id = p_id;
  perform public.log_admin_action(p_token, 'Actualizó consignación', 'Consignación', p_id::text);
end;
$$;

create or replace function public.admin_delete_consignment(p_token text, p_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, true);
  delete from public.consignments where id = p_id;
  perform public.log_admin_action(p_token, 'Eliminó consignación', 'Consignación', p_id::text);
end;
$$;

-- ============================================================================
-- 22. Expediente documental privado y NDA
-- ============================================================================

create or replace function public.admin_list_documents(p_token text)
returns setof public.listing_documents
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, false);
  return query select * from public.listing_documents order by created_at desc;
end;
$$;

create or replace function public.admin_upsert_document(p_token text, p_item jsonb)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, false);

  insert into public.listing_documents (
    id, item_type, item_id, item_folio, doc_type, file_name,
    file_url, is_confidential_nda, verified, uploaded_by
  )
  values (
    p_item->>'id',
    p_item->>'item_type',
    p_item->>'item_id',
    coalesce(p_item->>'item_folio', ''),
    coalesce(p_item->>'doc_type', 'Otro'),
    p_item->>'file_name',
    p_item->>'file_url',
    coalesce((p_item->>'is_confidential_nda')::boolean, true),
    coalesce((p_item->>'verified')::boolean, false),
    coalesce(p_item->>'uploaded_by', '')
  )
  on conflict (id) do update set
    doc_type = excluded.doc_type,
    file_name = excluded.file_name,
    file_url = excluded.file_url,
    is_confidential_nda = excluded.is_confidential_nda,
    verified = excluded.verified;

  perform public.log_admin_action(p_token, 'Guardó documento en expediente', 'Expediente', p_item->>'file_name');
end;
$$;

create or replace function public.admin_delete_document(p_token text, p_id text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, true);
  delete from public.listing_documents where id = p_id;
  perform public.log_admin_action(p_token, 'Eliminó documento de expediente', 'Expediente', p_id);
end;
$$;

-- ============================================================================
-- 23. Bitácora de auditoría (Solo administradora)
-- ============================================================================

create or replace function public.admin_list_audit_logs(p_token text)
returns setof public.audit_logs
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform public.require_admin_role(p_token, true);
  return query select * from public.audit_logs order by created_at desc limit 150;
end;
$$;

-- ============================================================================
-- 24. Permisos de ejecución RPC
-- ============================================================================
grant execute on function public.register_client_user(text, text, text, text, text) to anon, authenticated;
grant execute on function public.login_portal_user(text, text, text) to anon, authenticated;
grant execute on function public.logout_portal_user(text) to anon, authenticated;
grant execute on function public.list_public_traspasos() to anon, authenticated;
grant execute on function public.increment_traspaso_views(text) to anon, authenticated;
grant execute on function public.submit_public_lead(jsonb) to anon, authenticated;
grant execute on function public.submit_public_consignment(jsonb) to anon, authenticated;
grant execute on function public.admin_update_own_profile(text, text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.admin_change_own_password(text, text, text) to anon, authenticated;
grant execute on function public.admin_list_portal_users(text) to anon, authenticated;
grant execute on function public.admin_upsert_portal_user(text, jsonb) to anon, authenticated;
grant execute on function public.admin_delete_portal_user(text, uuid) to anon, authenticated;
grant execute on function public.admin_list_properties(text) to anon, authenticated;
grant execute on function public.admin_upsert_property(text, jsonb) to anon, authenticated;
grant execute on function public.admin_delete_property(text, text) to anon, authenticated;
grant execute on function public.admin_list_traspasos(text) to anon, authenticated;
grant execute on function public.admin_upsert_traspaso(text, jsonb) to anon, authenticated;
grant execute on function public.admin_delete_traspaso(text, text) to anon, authenticated;
grant execute on function public.admin_list_advisors(text) to anon, authenticated;
grant execute on function public.admin_upsert_advisor(text, jsonb) to anon, authenticated;
grant execute on function public.admin_delete_advisor(text, text, text) to anon, authenticated;
grant execute on function public.admin_list_leads(text) to anon, authenticated;
grant execute on function public.admin_update_lead(text, uuid, text, text, text, text) to anon, authenticated;
grant execute on function public.admin_delete_lead(text, uuid) to anon, authenticated;
grant execute on function public.admin_save_site_content(text, jsonb) to anon, authenticated;
grant execute on function public.admin_list_appointments(text) to anon, authenticated;
grant execute on function public.admin_upsert_appointment(text, jsonb) to anon, authenticated;
grant execute on function public.admin_delete_appointment(text, text) to anon, authenticated;
grant execute on function public.admin_list_consignments(text) to anon, authenticated;
grant execute on function public.admin_update_consignment(text, uuid, text, text) to anon, authenticated;
grant execute on function public.admin_delete_consignment(text, uuid) to anon, authenticated;
grant execute on function public.admin_list_documents(text) to anon, authenticated;
grant execute on function public.admin_upsert_document(text, jsonb) to anon, authenticated;
grant execute on function public.admin_delete_document(text, text) to anon, authenticated;
grant execute on function public.admin_list_audit_logs(text) to anon, authenticated;
