-- ============================================================================
-- Rai Plus Migration: 20261130_user_access_and_sessions.sql
-- Additive multi-school group metadata, user access & credential control,
-- persistent auth sessions with refresh rotation, login history, SMS alert
-- logs, and strict Row Level Security (RLS) policies.
-- ============================================================================

-- 1. Additive Institutional Group Columns on rai_schools
ALTER TABLE IF EXISTS public.rai_schools
  ADD COLUMN IF NOT EXISTS group_id TEXT,
  ADD COLUMN IF NOT EXISTS group_name TEXT,
  ADD COLUMN IF NOT EXISTS institution_type TEXT DEFAULT 'k12_school',
  ADD COLUMN IF NOT EXISTS branch_name TEXT,
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS website TEXT;

CREATE INDEX IF NOT EXISTS idx_rai_schools_group_id ON public.rai_schools (group_id);

-- 2. Additive User Access, Login ID, Lifecycle & Audit Columns on rai_users
ALTER TABLE IF EXISTS public.rai_users
  ADD COLUMN IF NOT EXISTS username TEXT,
  ADD COLUMN IF NOT EXISTS employee_id TEXT,
  ADD COLUMN IF NOT EXISTS department TEXT,
  ADD COLUMN IF NOT EXISTS branch TEXT,
  ADD COLUMN IF NOT EXISTS mobile TEXT,
  ADD COLUMN IF NOT EXISTS joining_date DATE,
  ADD COLUMN IF NOT EXISTS account_status TEXT NOT NULL DEFAULT 'Active'
    CHECK (account_status IN ('Active', 'Inactive', 'Suspended')),
  ADD COLUMN IF NOT EXISTS authorized_school_ids TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS created_by TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS deactivated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS deactivated_by TEXT,
  ADD COLUMN IF NOT EXISTS deactivation_reason TEXT,
  ADD COLUMN IF NOT EXISTS password_reset_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS password_reset_by TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_rai_users_username_lower
  ON public.rai_users (LOWER(username))
  WHERE username IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_rai_users_school_status
  ON public.rai_users (school_id, account_status);

-- 3. Persistent Hashed Sessions & Refresh Token Rotation Table
CREATE TABLE IF NOT EXISTS public.rai_auth_sessions (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  refresh_token_hash TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES public.rai_users(id) ON DELETE CASCADE,
  active_school_id TEXT REFERENCES public.rai_schools(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  refresh_expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  revoked_by TEXT,
  revoke_reason TEXT,
  ip_address TEXT,
  user_agent TEXT
);

CREATE INDEX IF NOT EXISTS idx_rai_auth_sessions_user ON public.rai_auth_sessions (user_id, revoked_at);
CREATE INDEX IF NOT EXISTS idx_rai_auth_sessions_expires ON public.rai_auth_sessions (refresh_expires_at);

-- 4. User Login & Credential Audit History Table
CREATE TABLE IF NOT EXISTS public.rai_user_login_history (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.rai_users(id) ON DELETE CASCADE,
  username TEXT,
  email TEXT NOT NULL,
  user_name TEXT NOT NULL,
  role TEXT NOT NULL,
  school_id TEXT REFERENCES public.rai_schools(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL CHECK (
    event_type IN (
      'login_success',
      'login_failed',
      'token_refreshed',
      'logout',
      'session_revoked',
      'account_blocked',
      'password_reset'
    )
  ),
  ip_address TEXT,
  user_agent TEXT,
  detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rai_login_history_user ON public.rai_user_login_history (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rai_login_history_school ON public.rai_user_login_history (school_id, created_at DESC);

-- 5. Configurable Administrative Role User-Management Permissions
CREATE TABLE IF NOT EXISTS public.rai_role_user_permissions (
  role TEXT PRIMARY KEY,
  can_create_users BOOLEAN NOT NULL DEFAULT FALSE,
  can_view_login_ids BOOLEAN NOT NULL DEFAULT FALSE,
  can_activate_deactivate BOOLEAN NOT NULL DEFAULT FALSE,
  can_suspend_users BOOLEAN NOT NULL DEFAULT FALSE,
  can_reset_passwords BOOLEAN NOT NULL DEFAULT FALSE,
  can_edit_users BOOLEAN NOT NULL DEFAULT FALSE,
  can_reassign_roles BOOLEAN NOT NULL DEFAULT FALSE,
  can_view_login_history BOOLEAN NOT NULL DEFAULT FALSE,
  can_revoke_sessions BOOLEAN NOT NULL DEFAULT FALSE,
  allowed_target_roles TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT
);

-- 6. SMS Alert Delivery Log (Visitor, Photo Gate Pass, Bus Morning/Evening, School In/Out, Fees)
CREATE TABLE IF NOT EXISTS public.rai_sms_alert_logs (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL REFERENCES public.rai_schools(id) ON DELETE CASCADE,
  service_type TEXT NOT NULL CHECK (
    service_type IN (
      'visitor_register',
      'gate_pass',
      'bus_morning_board',
      'school_in',
      'school_out',
      'bus_evening_board',
      'fee_receipt',
      'fee_reminder'
    )
  ),
  recipient_name TEXT NOT NULL,
  recipient_mobile TEXT NOT NULL,
  student_id TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Queued (Demo SMS)',
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rai_sms_alerts_school ON public.rai_sms_alert_logs (school_id, sent_at DESC);

-- ============================================================================
-- 7. STRICT ROW LEVEL SECURITY (RLS) POLICIES — MULTI-SCHOOL TENANT ISOLATION
-- ============================================================================

ALTER TABLE public.rai_auth_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rai_user_login_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rai_role_user_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rai_sms_alert_logs ENABLE ROW LEVEL SECURITY;

-- Helper function: extract current app role & school claims from JWT / session settings
CREATE OR REPLACE FUNCTION public.rai_current_role() RETURNS TEXT
LANGUAGE SQL STABLE AS $$
  SELECT COALESCE(
    NULLIF(current_setting('request.jwt.claim.role', true), ''),
    NULLIF(current_setting('app.current_user_role', true), ''),
    'anonymous'
  );
$$;

CREATE OR REPLACE FUNCTION public.rai_current_school_id() RETURNS TEXT
LANGUAGE SQL STABLE AS $$
  SELECT COALESCE(
    NULLIF(current_setting('request.jwt.claim.school_id', true), ''),
    NULLIF(current_setting('app.current_school_id', true), '')
  );
$$;

CREATE OR REPLACE FUNCTION public.rai_current_user_id() RETURNS TEXT
LANGUAGE SQL STABLE AS $$
  SELECT COALESCE(
    NULLIF(current_setting('request.jwt.claim.sub', true), ''),
    NULLIF(current_setting('app.current_user_id', true), '')
  );
$$;

-- Auth Sessions: only service_role, super_admin, or session owner can inspect; never cross-tenant
DROP POLICY IF EXISTS rai_auth_sessions_isolation ON public.rai_auth_sessions;
CREATE POLICY rai_auth_sessions_isolation ON public.rai_auth_sessions
  FOR ALL
  USING (
    public.rai_current_role() IN ('service_role', 'super_admin')
    OR user_id = public.rai_current_user_id()
  );

-- Login History: super_admin sees all; principals/school_admins see strictly their own school_id
DROP POLICY IF EXISTS rai_login_history_tenant_isolation ON public.rai_user_login_history;
CREATE POLICY rai_login_history_tenant_isolation ON public.rai_user_login_history
  FOR SELECT
  USING (
    public.rai_current_role() IN ('service_role', 'super_admin')
    OR (
      public.rai_current_role() IN ('principal', 'school_admin')
      AND school_id = public.rai_current_school_id()
    )
    OR user_id = public.rai_current_user_id()
  );

-- Role Permissions: readable by authenticated admins, writable ONLY by service_role / super_admin
DROP POLICY IF EXISTS rai_role_perms_super_admin_only ON public.rai_role_user_permissions;
CREATE POLICY rai_role_perms_super_admin_only ON public.rai_role_user_permissions
  FOR ALL
  USING (public.rai_current_role() IN ('service_role', 'super_admin'))
  WITH CHECK (public.rai_current_role() IN ('service_role', 'super_admin'));

-- SMS Alert Logs: strictly isolated per school_id (zero cross-school leakage)
DROP POLICY IF EXISTS rai_sms_alerts_tenant_isolation ON public.rai_sms_alert_logs;
CREATE POLICY rai_sms_alerts_tenant_isolation ON public.rai_sms_alert_logs
  FOR ALL
  USING (
    public.rai_current_role() IN ('service_role', 'super_admin')
    OR school_id = public.rai_current_school_id()
  )
  WITH CHECK (
    public.rai_current_role() IN ('service_role', 'super_admin')
    OR school_id = public.rai_current_school_id()
  );
