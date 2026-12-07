create table if not exists events (
  id text primary key,
  title text not null,
  organizer text not null,
  description text,
  event_type text,
  start_date date,
  end_date date,
  registration_deadline date,
  location text,
  mode text,
  eligibility text,
  official_url text not null,
  registration_url text,
  source_url text,
  image_url text,
  prize text,
  tags text[],
  verification_status text default 'verified',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists sources (
  id bigserial primary key,
  name text not null,
  website text not null,
  source_type text not null,
  active boolean default true,
  last_checked timestamptz
);
