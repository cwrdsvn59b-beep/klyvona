create table if not exists reading_passes (
  token_hash text primary key,
  token text not null unique,
  spread text not null,
  checkout_id text unique,
  created_at timestamptz not null default now(),
  opened_at timestamptz
);
