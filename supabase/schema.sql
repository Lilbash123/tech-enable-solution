-- ============================================================
-- Tech Enable Solution — database schema
-- Run this once in Supabase: Dashboard > SQL Editor > New query > Run
-- ============================================================

-- Profiles: one row per user, extends Supabase's built-in auth.users
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  bio text,
  created_at timestamptz default now()
);

-- Auto-create a profile row whenever someone signs up
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Course catalogue
create table public.courses (
  id text primary key,
  title text not null,
  description text,
  weeks text,
  price_ngn integer,
  icon text
);

insert into public.courses (id, title, description, weeks, price_ngn, icon) values
('ai-foundations','AI Foundations & Prompt Engineering','Learn to work with AI tools effectively for real tasks.','6 weeks · Beginner',25000,'🧠'),
('ai-video','Google Flow & AI Video Creation','Storyboard, generate, and publish AI-assisted video.','4 weeks · Beginner',20000,'🎬'),
('web-dev','Full-Stack Web Development','Build and deploy real web applications from scratch.','10 weeks · Beginner',40000,'💻'),
('mobile-dev','Mobile App Development','Design and ship mobile apps.','8 weeks · Intermediate',35000,'📱'),
('graphic-design','Graphic Design & Branding','Build a complete brand identity system.','5 weeks · Beginner',18000,'🎨'),
('digital-marketing','Digital Marketing Mastery','Plan, run, and measure marketing campaigns.','6 weeks · Beginner',22000,'📈');

-- Enrollments: which user is in which course, and how far along
create table public.enrollments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  course_id text references public.courses on delete cascade not null,
  progress_pct int default 0,
  enrolled_at timestamptz default now(),
  unique(user_id, course_id)
);

-- Subscriptions: mirrors each user's current Paystack plan/status
create table public.subscriptions (
  user_id uuid references auth.users on delete cascade primary key,
  paystack_customer_code text,
  paystack_subscription_code text,
  plan text default 'free',
  status text default 'trial',
  current_period_end timestamptz,
  updated_at timestamptz default now()
);

-- ============================================================
-- Row Level Security: every user can only see/edit their own rows
-- ============================================================
alter table public.profiles enable row level security;
alter table public.enrollments enable row level security;
alter table public.subscriptions enable row level security;
alter table public.courses enable row level security;

create policy "View own profile" on public.profiles for select using (auth.uid() = id);
create policy "Update own profile" on public.profiles for update using (auth.uid() = id);

create policy "View own enrollments" on public.enrollments for select using (auth.uid() = user_id);
create policy "Insert own enrollments" on public.enrollments for insert with check (auth.uid() = user_id);
create policy "Update own enrollments" on public.enrollments for update using (auth.uid() = user_id);

create policy "View own subscription" on public.subscriptions for select using (auth.uid() = user_id);

create policy "Anyone can view courses" on public.courses for select using (true);
