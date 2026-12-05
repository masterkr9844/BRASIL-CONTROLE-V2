begin;
create table if not exists public.players (
 id text primary key, gamertag text not null, first_seen timestamptz not null, last_seen timestamptz not null
);
create table if not exists public.log_files (
 name text primary key, processed_bytes bigint not null default 0, updated_at timestamptz not null default now()
);
create table if not exists public.game_events (
 id text primary key, file_name text not null references public.log_files(name), line_number bigint not null,
 occurred_at timestamptz, event_type text not null, player_id text references public.players(id), raw_line text not null,
 unique(file_name,line_number)
);
create table if not exists public.player_sessions (
 id text primary key, player_id text not null references public.players(id), connected_at timestamptz not null, disconnected_at timestamptz
);
create table if not exists public.kills (
 id text primary key references public.game_events(id), killer_id text not null references public.players(id), victim_id text not null references public.players(id), occurred_at timestamptz, weapon text
);
create table if not exists public.deaths (
 id text primary key references public.game_events(id), player_id text not null references public.players(id), occurred_at timestamptz, cause text
);
create table if not exists public.server_status (
 service_id text primary key, online_count integer, observed_at timestamptz
);
create table if not exists public.sync_history (
 id bigint generated always as identity primary key, started_at timestamptz not null default now(), finished_at timestamptz, status text not null, files_processed integer not null default 0
);
create index if not exists events_player_idx on public.game_events(player_id,occurred_at);
create index if not exists kills_killer_idx on public.kills(killer_id);
do $$ declare t text; begin foreach t in array array['players','log_files','game_events','player_sessions','kills','deaths','server_status','sync_history'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from anon, authenticated',t);
 execute format('grant select, insert, update, delete on public.%I to service_role',t);
end loop; end $$;
grant usage, select on sequence public.sync_history_id_seq to service_role;
commit;