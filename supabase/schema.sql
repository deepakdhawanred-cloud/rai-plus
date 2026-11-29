-- ============================================================================
-- Rai Plus — Supabase PostgreSQL Schema
-- Run this once in your Supabase Dashboard -> SQL Editor to create all tables.
-- ============================================================================

-- 1. Authoritative Full-State Persistence Snapshot (stores every module cleanly)
create table if not exists public.rai_app_state (
  id text primary key,
  schema_version integer not null,
  revision bigint not null default 1,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Schools (Multi-Tenant Master Table)
create table if not exists public.rai_schools (
  id text primary key,
  name text not null,
  code text not null,
  city text not null,
  state text not null,
  board text not null,
  session text not null,
  subscription_plan text not null,
  payment_status text not null default 'Paid',
  student_count integer not null default 0,
  enabled_features jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. Users (Accounts & Role Mapping)
create table if not exists public.rai_users (
  id text primary key,
  school_id text references public.rai_schools(id) on delete set null,
  name text not null,
  email text not null,
  role text not null,
  designation text not null,
  class_teacher_of text,
  subject_specialty text,
  updated_at timestamptz not null default now()
);
create index if not exists idx_rai_users_school_id on public.rai_users(school_id);

-- 4. Students (Tenant-Scoped Roster)
create table if not exists public.rai_students (
  id text primary key,
  school_id text not null references public.rai_schools(id) on delete cascade,
  admission_no text not null,
  name text not null,
  class_section text not null,
  house text,
  guardian_name text,
  guardian_phone text,
  attendance_pct numeric(5,2) default 0,
  updated_at timestamptz not null default now()
);
create index if not exists idx_rai_students_school_id on public.rai_students(school_id);

-- 5. Daily Attendance Records (Manual, RFID, Biometric)
create table if not exists public.rai_attendance (
  id text primary key,
  school_id text not null references public.rai_schools(id) on delete cascade,
  student_id text not null,
  attendance_date text not null,
  status text not null,
  mode text not null default 'manual',
  marked_by text,
  remarks text,
  updated_at timestamptz not null default now()
);
create index if not exists idx_rai_attendance_school_date on public.rai_attendance(school_id, attendance_date);

-- 6. Exam Marks Records
create table if not exists public.rai_exam_marks (
  id text primary key,
  school_id text not null references public.rai_schools(id) on delete cascade,
  student_id text not null,
  exam_name text not null,
  subject text not null,
  marks_obtained numeric(7,2) not null,
  max_marks numeric(7,2) not null,
  exam_date text,
  updated_at timestamptz not null default now()
);
create index if not exists idx_rai_exam_marks_school_student on public.rai_exam_marks(school_id, student_id);

-- 7. Fee Transactions & Receipts
create table if not exists public.rai_fee_transactions (
  id text primary key,
  school_id text not null references public.rai_schools(id) on delete cascade,
  student_id text not null,
  amount_inr numeric(12,2) not null,
  status text not null,
  payment_mode text,
  paid_on text,
  receipt_no text,
  updated_at timestamptz not null default now()
);
create index if not exists idx_rai_fee_tx_school_student on public.rai_fee_transactions(school_id, student_id);

-- 8. Public & Admission Enquiries
create table if not exists public.rai_public_enquiries (
  id text primary key,
  enquiry_type text not null,
  school_or_org_name text,
  contact_name text not null,
  email text not null,
  phone text not null,
  city_state text,
  message text,
  created_date text,
  updated_at timestamptz not null default now()
);

-- 9. Audit Logs
create table if not exists public.rai_audit_logs (
  id text primary key,
  school_id text,
  actor_name text not null,
  actor_role text not null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  detail text not null,
  logged_at text not null
);
create index if not exists idx_rai_audit_logs_school_time on public.rai_audit_logs(school_id, logged_at desc);

-- 10. Staff Attendance (Synced with Automated Payroll)
create table if not exists public.rai_staff_attendance (
  id text primary key,
  school_id text not null references public.rai_schools(id) on delete cascade,
  staff_id text not null,
  attendance_date text not null,
  status text not null,
  marking_mode text not null default 'manual',
  check_in_time text,
  check_out_time text,
  marked_by text,
  updated_at timestamptz not null default now()
);
create index if not exists idx_rai_staff_att_school_date on public.rai_staff_attendance(school_id, attendance_date);

-- 11. Digital Gate Passes
create table if not exists public.rai_gate_passes (
  id text primary key,
  school_id text not null references public.rai_schools(id) on delete cascade,
  pass_code text not null,
  subject_type text not null,
  person_name text not null,
  reason text not null,
  expected_exit_time text not null,
  status text not null,
  approved_by text,
  updated_at timestamptz not null default now()
);
create index if not exists idx_rai_gate_passes_school on public.rai_gate_passes(school_id, updated_at desc);

-- 12. Digital Visitors Register
create table if not exists public.rai_visitors (
  id text primary key,
  school_id text not null references public.rai_schools(id) on delete cascade,
  badge_code text not null,
  visitor_name text not null,
  phone text not null,
  category text not null,
  purpose text not null,
  person_to_meet text not null,
  id_proof_masked text not null,
  status text not null,
  check_in_at text not null,
  check_out_at text,
  duration_minutes integer,
  updated_at timestamptz not null default now()
);
create index if not exists idx_rai_visitors_school on public.rai_visitors(school_id, check_in_at desc);

-- ============================================================================
-- Row Level Security (RLS)
-- Enabled on every table by default. Connect the Rai Plus server using your
-- Supabase Secret key (SUPABASE_SECRET_KEY) so backend mutations succeed while
-- browser/public keys cannot directly read or modify school data.
-- ============================================================================
alter table public.rai_app_state enable row level security;
alter table public.rai_schools enable row level security;
alter table public.rai_users enable row level security;
alter table public.rai_students enable row level security;
alter table public.rai_attendance enable row level security;
alter table public.rai_exam_marks enable row level security;
alter table public.rai_fee_transactions enable row level security;
alter table public.rai_public_enquiries enable row level security;
alter table public.rai_audit_logs enable row level security;
alter table public.rai_staff_attendance enable row level security;
alter table public.rai_gate_passes enable row level security;
alter table public.rai_visitors enable row level security;

-- ============================================================================
-- Additive Migration: The Counsellor AI — Personal Counselling & Student Hub
-- Strictly isolated from school tenants (no artificial school_id binding).
-- ============================================================================
create table if not exists public.individual_profiles (
  id text primary key,
  user_id text not null references public.rai_users(id) on delete cascade,
  account_scope text not null,
  full_name text not null,
  date_of_birth text not null,
  is_minor boolean not null default false,
  city text,
  state text,
  class_or_level text,
  unified_growth_consent boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.guardian_relationships (
  id text primary key,
  minor_user_id text not null references public.rai_users(id) on delete cascade,
  guardian_name text not null,
  relation text not null,
  guardian_mobile text,
  guardian_email text,
  consent_confirmed boolean not null default false,
  consent_timestamp text not null
);

create table if not exists public.service_catalog (
  id text primary key,
  code text not null unique,
  name text not null,
  vertical text not null,
  billing_cycle text not null,
  price_inr numeric(10,2) not null default 0,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.counselling_appointments (
  id text primary key,
  client_user_id text not null,
  category text not null,
  assigned_counsellor_id text,
  status text not null,
  emergency_risk_flagged boolean not null default false,
  preferred_slot text,
  updated_at timestamptz not null default now()
);

create table if not exists public.counselling_consents (
  id text primary key,
  user_id text not null,
  consent_type text not null,
  granted boolean not null,
  actor_name text not null,
  logged_at text not null
);

create table if not exists public.n3c_profiles (
  id text primary key,
  user_id text not null,
  pair_invite_code text not null,
  paired_with_id text,
  partner_comparison_consent boolean not null default false,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.counselling_notes (
  id text primary key,
  client_user_id text not null,
  counsellor_user_id text not null,
  risk_escalation_status text not null default 'None',
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.habit_programmes (
  id text primary key,
  user_id text not null,
  habit_type text not null,
  dependence_risk_level text not null,
  current_streak_days integer not null default 0,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.habit_daily_logs (
  id text primary key,
  programme_id text not null references public.habit_programmes(id) on delete cascade,
  user_id text not null,
  log_date text not null,
  target_met boolean not null,
  urge_intensity integer not null default 5
);

create table if not exists public.student_goals (
  id text primary key,
  user_id text not null,
  title text not null,
  category text not null,
  target_date text,
  progress_pct integer not null default 0,
  status text not null default 'Active'
);

create table if not exists public.cognitive_games (
  id text primary key,
  name text not null,
  skill_developed text not null,
  free_tier_available boolean not null default true,
  active boolean not null default true
);

create table if not exists public.game_attempts (
  id text primary key,
  user_id text not null,
  game_id text not null,
  difficulty integer not null default 1,
  score integer not null,
  accuracy_pct integer not null,
  played_at timestamptz not null default now()
);

create table if not exists public.student_achievements (
  user_id text primary key,
  total_points integer not null default 0,
  level integer not null default 1,
  streak_days integer not null default 0,
  badges jsonb not null default '[]'::jsonb
);

create table if not exists public.subscriptions (
  id text primary key,
  user_id text not null,
  service_id text not null,
  billing_cycle text not null,
  status text not null,
  valid_until text not null
);

create table if not exists public.payment_transactions (
  id text primary key,
  receipt_no text not null unique,
  user_id text not null,
  service_id text not null,
  total_paid_inr numeric(10,2) not null default 0,
  status text not null,
  created_at timestamptz not null default now()
);

alter table public.individual_profiles enable row level security;
alter table public.guardian_relationships enable row level security;
alter table public.service_catalog enable row level security;
alter table public.counselling_appointments enable row level security;
alter table public.counselling_consents enable row level security;
alter table public.n3c_profiles enable row level security;
alter table public.counselling_notes enable row level security;
alter table public.habit_programmes enable row level security;
alter table public.habit_daily_logs enable row level security;
alter table public.student_goals enable row level security;
alter table public.cognitive_games enable row level security;
alter table public.game_attempts enable row level security;
alter table public.student_achievements enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payment_transactions enable row level security;

-- ============================================================================
-- Additive Migration: Multi-Tenant Payment Configuration & Direct Settlement
-- Platform Merchant ('The Counsellor', school_id IS NULL) vs Per-School Tenants
-- ============================================================================
create table if not exists public.merchant_payment_configs (
  id text primary key,
  scope text not null check (scope in ('platform', 'school')),
  school_id text references public.rai_schools(id) on delete cascade,
  merchant_legal_name text not null,
  merchant_display_name text not null,
  upi_id text not null,
  upi_payee_name text not null,
  gateway_provider text not null default 'none',
  gateway_mode text not null default 'test',
  gateway_key_id text,
  bank_account_encrypted jsonb,
  gateway_key_secret_encrypted jsonb,
  gateway_webhook_secret_encrypted jsonb,
  enabled_rails jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by text not null
);
create unique index if not exists idx_merchant_payment_cfg_scope_school
  on public.merchant_payment_configs (scope, coalesce(school_id, '__platform__'));

create table if not exists public.payment_orders (
  id text primary key,
  order_ref text not null unique,
  idempotency_key text not null,
  scope text not null check (scope in ('platform', 'school')),
  school_id text references public.rai_schools(id) on delete cascade,
  merchant_config_id text not null references public.merchant_payment_configs(id),
  product_domain text not null,
  payer_user_id text,
  student_id text,
  amount_inr numeric(12,2) not null,
  selected_rail text not null,
  status text not null,
  receipt_no text,
  refunded_amount_inr numeric(12,2) not null default 0,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_payment_orders_scope_school on public.payment_orders(scope, school_id, created_at desc);

create table if not exists public.payment_webhook_events (
  id text primary key,
  provider text not null,
  provider_event_id text not null,
  merchant_config_id text not null,
  scope text not null,
  school_id text,
  order_ref text,
  event_type text not null,
  signature_valid boolean not null default false,
  status text not null,
  received_at timestamptz not null default now()
);

create table if not exists public.payment_refunds (
  id text primary key,
  refund_ref text not null unique,
  order_id text not null references public.payment_orders(id),
  scope text not null,
  school_id text,
  amount_inr numeric(12,2) not null,
  reason text not null,
  status text not null,
  initiated_by text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.payment_audit_logs (
  id text primary key,
  scope text not null,
  school_id text,
  actor_user_id text not null,
  actor_role text not null,
  action text not null,
  entity_id text not null,
  detail text not null,
  logged_at timestamptz not null default now()
);

alter table public.merchant_payment_configs enable row level security;
alter table public.payment_orders enable row level security;
alter table public.payment_webhook_events enable row level security;
alter table public.payment_refunds enable row level security;
alter table public.payment_audit_logs enable row level security;


-- ============================================================================
-- 7-DAY FREE TRIAL IDENTITY REGISTRY & PAYMENT NOTIFICATIONS (MIGRATION 20261137)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.trial_identity_registry (
  id TEXT PRIMARY KEY,
  normalized_email TEXT NOT NULL,
  normalized_mobile TEXT NOT NULL DEFAULT '',
  first_user_id TEXT NOT NULL,
  trial_product_id TEXT NOT NULL,
  trial_started_at TIMESTAMPTZ NOT NULL,
  trial_expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_trial_identity_email ON public.trial_identity_registry (normalized_email);
CREATE INDEX IF NOT EXISTS idx_trial_identity_mobile ON public.trial_identity_registry (normalized_mobile);
ALTER TABLE public.trial_identity_registry ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.hub_notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_hub_notifications_user ON public.hub_notifications (user_id, created_at DESC);
ALTER TABLE public.hub_notifications ENABLE ROW LEVEL SECURITY;
