create table if not exists reading_access (
  id bigserial primary key,
  token_hash text not null unique,
  payment_id text not null unique,
  status text not null check (status in ('paid', 'active', 'complete')),
  spread text not null,
  theme text,
  question text,
  picked text,
  phase text not null default 'welcome',
  session_hash text unique,
  csrf_hash text,
  created_at timestamptz not null default now(),
  activated_at timestamptz,
  completed_at timestamptz
);

create table if not exists reading_attempt_log (
  ip_hash text not null,
  created_at timestamptz not null default now()
);
