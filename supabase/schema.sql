create table if not exists public.nexus_data (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    key text not null,
    value jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now(),
    unique (user_id, key)
);

alter table public.nexus_data enable row level security;

create policy "Usuários podem ler seus dados" on public.nexus_data
for select
using (auth.uid() = user_id);

create policy "Usuários podem inserir seus dados" on public.nexus_data
for insert
with check (auth.uid() = user_id);

create policy "Usuários podem atualizar seus dados" on public.nexus_data
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Usuários podem excluir seus dados" on public.nexus_data
for delete
using (auth.uid() = user_id);

create index if not exists nexus_data_user_key_idx on public.nexus_data (user_id, key);
