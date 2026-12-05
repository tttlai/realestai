-- Enquiries from the website form at realestai.in/enquire/ (website/public/enquire/).
-- Run once in the Supabase SQL editor. The form writes with the publishable (anon) key, which is
-- public, so anon may only add rows: it can't read, change or delete them. You read them in the
-- Table Editor (or with the secret key, which bypasses these rules).

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  phone text not null check (phone ~ '^[0-9]{8,15}$'),  -- country code, no +: 919876543210
  email text check (char_length(email) <= 200),
  business text check (char_length(business) <= 200),
  interests text[] not null default '{}' check (cardinality(interests) <= 10),
  message text check (char_length(message) <= 2000),
  source text check (char_length(source) <= 100),     -- instagram, utm_source, referrer
  page text check (char_length(page) <= 300),
  status text not null default 'new',                  -- new / contacted / won / lost
  notes text                                           -- yours, not the form's
);

create index on public.enquiries (created_at desc);

alter table public.enquiries enable row level security;

revoke all on public.enquiries from anon, authenticated;
grant insert (name, phone, email, business, interests, message, source, page)
  on public.enquiries to anon;

create policy "website form can add enquiries"
  on public.enquiries for insert to anon
  with check (true);
