-- ═══════════════════════════════════════════════════════════════════════════
-- PreçoCerto — Esquema do banco de dados (Supabase / PostgreSQL)
-- Rode este script no SQL Editor do Supabase.
-- ═══════════════════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. TABELA: profiles
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id                    uuid primary key references auth.users (id) on delete cascade,
  nome                  text,
  email                 text,
  plano                 text not null default 'free'
                          check (plano in ('free', 'starter', 'pro', 'anual')),
  status_assinatura     text not null default 'trial'
                          check (status_assinatura in ('ativa', 'cancelada', 'expirada', 'trial')),
  trial_expira_em       timestamptz,
  assinatura_id_mp      text,
  assinatura_expira_em  timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. TABELA: produtos
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.produtos (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references public.profiles (id) on delete cascade,
  nome                text not null,
  plataforma          text,
  custo_produto       numeric(12, 2) default 0,
  frete_entrada       numeric(12, 2) default 0,
  embalagem           numeric(12, 2) default 0,
  taxa_plataforma     numeric(6, 2)  default 0,
  regime_tributario   text,
  aliquota_imposto    numeric(6, 2)  default 0,
  frete_saida         numeric(12, 2) default 0,
  margem_desejada     numeric(6, 2)  default 0,
  preco_concorrente   numeric(12, 2) default 0,
  preco_minimo        numeric(12, 2) default 0,
  preco_sugerido      numeric(12, 2) default 0,
  preco_competitivo   numeric(12, 2) default 0,
  lucro_liquido       numeric(12, 2) default 0,
  margem_liquida      numeric(6, 2)  default 0,
  created_at          timestamptz not null default now()
);

create index if not exists produtos_user_id_idx on public.produtos (user_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. TABELA: pagamentos
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.pagamentos (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid references public.profiles (id) on delete set null,
  mp_payment_id       text,
  mp_subscription_id  text,
  plano               text,
  valor               numeric(12, 2),
  status              text,
  created_at          timestamptz not null default now()
);

create index if not exists pagamentos_user_id_idx on public.pagamentos (user_id);

-- ═══════════════════════════════════════════════════════════════════════════
-- 4. ROW LEVEL SECURITY — cada usuário acessa apenas os próprios dados
-- ═══════════════════════════════════════════════════════════════════════════
alter table public.profiles   enable row level security;
alter table public.produtos   enable row level security;
alter table public.pagamentos enable row level security;

-- ── profiles ──
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

-- ── produtos ──
drop policy if exists "produtos_select_own" on public.produtos;
create policy "produtos_select_own" on public.produtos
  for select using (auth.uid() = user_id);

drop policy if exists "produtos_insert_own" on public.produtos;
create policy "produtos_insert_own" on public.produtos
  for insert with check (auth.uid() = user_id);

drop policy if exists "produtos_update_own" on public.produtos;
create policy "produtos_update_own" on public.produtos
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "produtos_delete_own" on public.produtos;
create policy "produtos_delete_own" on public.produtos
  for delete using (auth.uid() = user_id);

-- ── pagamentos ──
-- Apenas leitura pelo próprio usuário. A escrita é feita pela Edge Function
-- (service role), que ignora RLS — por isso não há policy de insert pública.
drop policy if exists "pagamentos_select_own" on public.pagamentos;
create policy "pagamentos_select_own" on public.pagamentos
  for select using (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════════════════════
-- 5. TRIGGER — cria o perfil automaticamente ao registrar um usuário,
--    já com plano 'free', status 'trial' e 14 dias de período gratuito.
-- ═══════════════════════════════════════════════════════════════════════════
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nome, email, plano, status_assinatura, trial_expira_em)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nome', new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    'free',
    'trial',
    now() + interval '14 days'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ═══════════════════════════════════════════════════════════════════════════
-- 6. TRIGGER auxiliar — mantém updated_at sempre atualizado em profiles
-- ═══════════════════════════════════════════════════════════════════════════
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();
