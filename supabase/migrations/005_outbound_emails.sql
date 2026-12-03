-- Outbound client emails sent from admin via Resend
create table if not exists public.outbound_emails (
  id uuid primary key default gen_random_uuid(),
  to_email text not null,
  to_name text,
  subject text not null,
  body text not null,
  provider_message_id text,
  status text not null default 'sent',
  sent_by uuid references auth.users(id) on delete set null,
  client_id uuid references public.clients(id) on delete set null,
  inquiry_id uuid references public.inquiries(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists outbound_emails_created_at_idx
  on public.outbound_emails (created_at desc);

alter table public.outbound_emails enable row level security;

create policy "Staff read outbound emails"
  on public.outbound_emails for select to authenticated
  using (public.get_user_role() in ('super_admin', 'admin', 'editor'));

create policy "Staff insert outbound emails"
  on public.outbound_emails for insert to authenticated
  with check (public.get_user_role() in ('super_admin', 'admin', 'editor'));
