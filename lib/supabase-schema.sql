-- profiles
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  display_name text,
  avatar_url text,
  bio text,
  location text default 'South Africa',
  subscription_tier text default 'free',
  total_comics_read integer default 0,
  total_ratings integer default 0,
  created_at timestamptz default now()
);

-- publishers
create table publishers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  logo_url text,
  type text check (type in ('western','manga','indie','local')),
  external_id integer
);

-- comics
create table comics (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issue_number text,
  series_name text,
  description text,
  cover_url text,
  publisher_id uuid references publishers(id),
  genres text[],
  avg_rating numeric(3,2) default 0,
  total_ratings integer default 0,
  trending_score numeric default 0,
  release_date date,
  external_id text unique,
  age_rating text,
  page_count integer,
  created_at timestamptz default now()
);

-- ratings
create table ratings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  comic_id uuid references comics(id) on delete cascade,
  rating numeric(2,1) check (rating >= 0.5 and rating <= 5.0),
  review_text text,
  review_contains_spoilers boolean default false,
  likes_count integer default 0,
  created_at timestamptz default now(),
  unique(user_id, comic_id)
);

-- reading_list
create table reading_list (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  comic_id uuid references comics(id) on delete cascade,
  status text check (status in ('want_to_read','currently_reading','read','dropped')),
  created_at timestamptz default now(),
  unique(user_id, comic_id)
);

-- follows
create table follows (
  follower_id uuid references auth.users on delete cascade,
  following_id uuid references auth.users on delete cascade,
  created_at timestamptz default now(),
  primary key(follower_id, following_id)
);

-- lists
create table lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  title text not null,
  description text,
  is_public boolean default true,
  created_at timestamptz default now()
);

-- list_items
create table list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid references lists(id) on delete cascade,
  comic_id uuid references comics(id) on delete cascade,
  position integer,
  note text
);

-- RLS
alter table profiles enable row level security;
alter table ratings enable row level security;
alter table reading_list enable row level security;
alter table follows enable row level security;
alter table lists enable row level security;
alter table list_items enable row level security;

-- Public read
create policy "public read profiles" on profiles for select using (true);
create policy "public read comics" on comics for select using (true);
create policy "public read ratings" on ratings for select using (true);
create policy "public read publishers" on publishers for select using (true);

-- Own write
create policy "own ratings" on ratings for all using (auth.uid() = user_id);
create policy "own reading_list" on reading_list for all using (auth.uid() = user_id);
create policy "own follows" on follows for all using (auth.uid() = follower_id);
create policy "own lists" on lists for all using (auth.uid() = user_id);
create policy "own list_items" on list_items for all using (
  list_id in (select id from lists where user_id = auth.uid())
);
create policy "own profile" on profiles for update using (auth.uid() = id);
create policy "insert own profile" on profiles for insert with check (auth.uid() = id);

-- Auto create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, display_name)
  values (new.id, split_part(new.email, '@', 1), split_part(new.email, '@', 1));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
