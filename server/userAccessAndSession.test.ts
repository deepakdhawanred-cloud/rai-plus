import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import type { Request, Response } from 'express';
import { createInitialDatabase } from './seedData.ts';
import {
  WISDOM_ALL_SCHOOL_IDS,
  WISDOM_SCHOOL_IDS,
  ensureWisdomVidyapeethGroupSeeded,
} from './wisdomGroupSeed.ts';
import { ensureDemoSchoolsPopulated } from './demoSchoolsDataSeed.ts';
import {
  countActiveSessionsForUser,
  findActiveSessionByAccessToken,
  issuePersistentSession,
  recordLoginHistoryEvent,
  revokeAllUserSessions,
  rotatePersistentSession,
} from './authSessionStore.ts';
import { generateSecureTemporaryPassword } from './userManagementRoutes.ts';
import {
  DEFAULT_ROLE_USER_PERMISSIONS,
  canActorAccessSchool,
  canActorCreateRoleInSchool,
  canActorManageTargetUser,
} from '../src/utils/userAccessPolicy.ts';
import { getEnabledFeaturesForSchool } from '../src/utils/subscriptionEntitlements.ts';
import { verifyPassword } from './security.ts';

function createMockReqRes() {
  const headers: Record<string, string | string[]> = {};
  const req = {
    ip: '127.0.0.1',
    secure: false,
    headers: { 'user-agent': 'RaiPlusTestRunner/1.0' },
  } as unknown as Request;
  const res = {
    getHeader: (k: string) => headers[k.toLowerCase()],
    setHeader: (k: string, v: string | string[]) => {
      headers[k.toLowerCase()] = v;
    },
  } as unknown as Response;
  return { req, res, headers };
}

test('Wisdom Vidyapeeth Group (Jind) seeds all 3 campuses with strict 6-service restrictions & full demo data', () => {
  const db = createInitialDatabase();
  const mutated = ensureWisdomVidyapeethGroupSeeded(db);
  assert.equal(mutated, true, 'First seed call should populate Wisdom Vidyapeeth Group');
  assert.equal(ensureWisdomVidyapeethGroupSeeded(db), false, 'Second seed call must be strictly idempotent');

  for (const sid of WISDOM_ALL_SCHOOL_IDS) {
    const school = db.schools.find((s) => s.id === sid);
    assert.ok(school, `School ${sid} must exist`);
    assert.equal(school.groupName, 'Wisdom Vidyapeeth Group (Jind)');

    const enabled = getEnabledFeaturesForSchool(school);
    assert.ok(enabled.includes('school_operations'), 'Digital Visitor Register & Photo Gate Pass enabled');
    assert.ok(enabled.includes('core_attendance_notebook'), 'Attendance enabled');
    assert.ok(enabled.includes('finance_fees'), 'Fee Management enabled');
    assert.ok(enabled.includes('transport_basic'), 'Transport Bus Boarding enabled');
    assert.ok(enabled.includes('google_maps_gps'), 'Live GPS Transport Monitoring enabled');

    // Modules explicitly outside client scope must be disabled
    assert.equal(enabled.includes('marks_report_cards'), false);
    assert.equal(enabled.includes('clinical_remedial_care'), false);
    assert.equal(enabled.includes('intelligence_games'), false);
    assert.equal(enabled.includes('cognitive_vcip_thinking'), false);

    // Demo entries exist per campus
    assert.ok(db.students.some((st) => st.schoolId === sid), `Demo students exist for ${sid}`);
    assert.ok((db.busRoutes || []).some((r) => r.schoolId === sid && r.gpsEnabled), `GPS bus route exists for ${sid}`);
    assert.ok((db.gatePasses || []).some((g) => g.schoolId === sid && Boolean(g.photoDataUrl)), `Photo gate pass exists for ${sid}`);
    assert.ok((db.visitorLogs || []).some((v) => v.schoolId === sid && Boolean(v.photoDataUrl)), `Visitor register with photo exists for ${sid}`);
    assert.ok((db.smsAlertLogs || []).some((sms) => sms.schoolId === sid), `SMS alert log exists for ${sid}`);
  }

  // Morning & Evening bus boarding + School In/Out demo records
  const shivBus = (db.transportAttendance || []).filter((t) => t.schoolId === WISDOM_SCHOOL_IDS.shiv);
  assert.ok(shivBus.some((t) => t.shift === 'Morning'), 'Morning bus boarding seeded');
  assert.ok(shivBus.some((t) => t.shift === 'Evening'), 'Evening bus boarding seeded');
  const shivAtt = db.attendance.find((a) => a.schoolId === WISDOM_SCHOOL_IDS.shiv);
  assert.ok(shivAtt?.schoolInTime && shivAtt?.schoolOutTime, 'School In and Out timestamps seeded');

  // Client credentials verify with salted scrypt hashes
  const director = db.users.find((u) => u.email === 'director@wisdomvidyapeeth.in');
  assert.ok(director?.passwordHash, 'Wisdom Group Director password must be hashed');
  assert.equal(verifyPassword('Wisdom@2026', director.passwordHash), true);
  assert.deepEqual(director.authorizedSchoolIds, WISDOM_ALL_SCHOOL_IDS);
});

test('Role-based user creation, multi-school isolation, and anti-privilege-escalation enforcement', () => {
  const db = createInitialDatabase();
  ensureWisdomVidyapeethGroupSeeded(db);

  const superAdmin = db.users.find((u) => u.role === 'super_admin')!;
  const wisdomDirector = db.users.find((u) => u.id === 'usr-wvg-director')!;
  const shivPrincipal = db.users.find((u) => u.id === 'usr-wvg-shiv-principal')!;
  const visPrincipal = db.users.find((u) => u.schoolId === 'school-vis-jjr' && u.role === 'principal')!;
  const teacher = db.users.find((u) => u.role === 'teacher')!;

  // Super Admin: global scope, can create COO / Principal / Teacher in any school
  assert.equal(
    canActorCreateRoleInSchool({
      actor: superAdmin,
      targetRole: 'principal',
      targetSchoolId: WISDOM_SCHOOL_IDS.shiv,
      configuredMap: DEFAULT_ROLE_USER_PERMISSIONS,
    }).allowed,
    true,
  );

  // Wisdom Group Director (org-scoped COO): can access all 3 Wisdom campuses, BLOCKED from VIS
  assert.equal(canActorAccessSchool(wisdomDirector, WISDOM_SCHOOL_IDS.shiv), true);
  assert.equal(canActorAccessSchool(wisdomDirector, WISDOM_SCHOOL_IDS.academy), true);
  assert.equal(canActorAccessSchool(wisdomDirector, WISDOM_SCHOOL_IDS.xyz), true);
  assert.equal(canActorAccessSchool(wisdomDirector, 'school-vis-jjr'), false);

  // Principal: can create teachers in their OWN school, BLOCKED from other schools and from creating Super Admin / Principal
  assert.equal(
    canActorCreateRoleInSchool({
      actor: shivPrincipal,
      targetRole: 'teacher',
      targetSchoolId: WISDOM_SCHOOL_IDS.shiv,
      configuredMap: DEFAULT_ROLE_USER_PERMISSIONS,
    }).allowed,
    true,
  );
  assert.equal(
    canActorCreateRoleInSchool({
      actor: shivPrincipal,
      targetRole: 'teacher',
      targetSchoolId: WISDOM_SCHOOL_IDS.academy,
      configuredMap: DEFAULT_ROLE_USER_PERMISSIONS,
    }).allowed,
    false,
    'Principal must NEVER create users in another school',
  );
  assert.equal(
    canActorCreateRoleInSchool({
      actor: shivPrincipal,
      targetRole: 'super_admin',
      targetSchoolId: null,
      configuredMap: DEFAULT_ROLE_USER_PERMISSIONS,
    }).allowed,
    false,
    'Principal must NEVER create Super Admin',
  );

  // Principal cannot modify Super Admin or another school's user
  assert.equal(
    canActorManageTargetUser({
      actor: shivPrincipal,
      target: superAdmin,
      action: 'status',
      configuredMap: DEFAULT_ROLE_USER_PERMISSIONS,
    }).allowed,
    false,
  );
  assert.equal(
    canActorManageTargetUser({
      actor: shivPrincipal,
      target: visPrincipal,
      action: 'view',
      configuredMap: DEFAULT_ROLE_USER_PERMISSIONS,
    }).allowed,
    false,
  );

  // Teacher has no user-management authority
  assert.equal(
    canActorCreateRoleInSchool({
      actor: teacher,
      targetRole: 'student',
      targetSchoolId: teacher.schoolId,
      configuredMap: DEFAULT_ROLE_USER_PERMISSIONS,
    }).allowed,
    false,
  );
});

test('Teacher session persistence, refresh token rotation, and immediate deactivation revocation', () => {
  const db = createInitialDatabase();
  const teacher = db.users.find((u) => u.role === 'teacher')!;
  const { req, res, headers } = createMockReqRes();

  // 1. Issue persistent session (persisted in db.authSessions, survives worker restart!)
  const issued = issuePersistentSession({
    db,
    user: teacher,
    activeSchoolId: teacher.schoolId,
    res,
    req,
  });
  assert.ok(issued.token.length >= 32);
  assert.ok(issued.refreshToken.length >= 32);
  assert.equal(countActiveSessionsForUser(db, teacher.id), 1);
  assert.ok(Array.isArray(headers['set-cookie']) && headers['set-cookie'].length === 2, 'Sets both rai_session and rai_refresh HttpOnly cookies');

  // 2. Simulate full server restart (serialize & deserialize db.json) -> teacher session STILL valid!
  const persistedCopy = JSON.parse(JSON.stringify(db));
  const restored = findActiveSessionByAccessToken(persistedCopy, issued.token);
  assert.ok(restored, 'Teacher session must survive server worker restart without logging out');
  assert.equal(restored.userId, teacher.id);

  // 3. Simulate access token expiry -> refresh token cleanly rotates and keeps teacher logged in!
  const { req: req2, res: res2 } = createMockReqRes();
  const rotated = rotatePersistentSession({
    db: persistedCopy,
    rawRefreshToken: issued.refreshToken,
    res: res2,
    req: req2,
  });
  assert.equal(rotated.ok, true, 'Refresh token must seamlessly rotate session');
  if (rotated.ok) {
    assert.notEqual(rotated.token, issued.token, 'Access token must rotate');
    assert.notEqual(rotated.refreshToken, issued.refreshToken, 'Refresh token must rotate');
  }

  // 4. Deactivating account immediately revokes all active sessions & blocks refresh!
  const targetInCopy = persistedCopy.users.find((u: { id: string }) => u.id === teacher.id)!;
  targetInCopy.accountStatus = 'Inactive';
  const revoked = revokeAllUserSessions(persistedCopy, teacher.id, 'Principal', 'Account deactivated');
  assert.equal(revoked, 1, 'All active sessions revoked immediately');
  assert.equal(countActiveSessionsForUser(persistedCopy, teacher.id), 0);
  if (rotated.ok) {
    assert.equal(findActiveSessionByAccessToken(persistedCopy, rotated.token), null, 'Revoked access token rejected');
    const { req: req3, res: res3 } = createMockReqRes();
    const blockedRefresh = rotatePersistentSession({
      db: persistedCopy,
      rawRefreshToken: rotated.refreshToken,
      res: res3,
      req: req3,
    });
    assert.equal(blockedRefresh.ok, false, 'Revoked refresh token rejected');
  }

  // 5. Login history & temporary password strength
  recordLoginHistoryEvent(db, { user: teacher, eventType: 'login_success', req, detail: 'Test login' });
  assert.ok((db.userLoginHistory || []).length >= 1);
  const tempPass = generateSecureTemporaryPassword(12);
  assert.equal(tempPass.length, 12);
  assert.match(tempPass, /[A-Z]/);
  assert.match(tempPass, /[a-z]/);
  assert.match(tempPass, /[0-9]/);
});

test('Supabase migration 20261130_user_access_and_sessions.sql defines tables and strict RLS policies', () => {
  const sqlPath = path.resolve(process.cwd(), 'supabase', 'migrations', '20261130_user_access_and_sessions.sql');
  assert.ok(fs.existsSync(sqlPath), 'Migration file must exist');
  const sql = fs.readFileSync(sqlPath, 'utf-8');
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.rai_auth_sessions'));
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.rai_user_login_history'));
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.rai_role_user_permissions'));
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.rai_sms_alert_logs'));
  assert.ok(sql.includes('ENABLE ROW LEVEL SECURITY'));
  assert.ok(sql.includes('rai_login_history_tenant_isolation'));
  assert.ok(sql.includes('rai_sms_alerts_tenant_isolation'));
});

test('All demo schools have >= 50 students, globally unique usernames, verified logins, and zero 1st-login default password leaks', () => {
  const db = createInitialDatabase();
  ensureWisdomVidyapeethGroupSeeded(db);
  const firstRun = ensureDemoSchoolsPopulated(db);
  assert.equal(firstRun, true, 'First demo population run should seed students and credentials');
  assert.equal(ensureDemoSchoolsPopulated(db), false, 'Second demo population run must be idempotent');

  // 1. Every demo school must have at least 50 students with fee ledgers and attendance records
  const demoSchoolIds = [
    'school-svm-kk',
    'school-dpa-knl',
    WISDOM_SCHOOL_IDS.shiv,
    WISDOM_SCHOOL_IDS.academy,
    WISDOM_SCHOOL_IDS.xyz,
  ];
  for (const sid of demoSchoolIds) {
    const stuCount = db.students.filter((s) => s.schoolId === sid).length;
    const feeCount = db.feeAccounts.filter((f) => f.schoolId === sid).length;
    const attCount = db.attendance.filter((a) => a.schoolId === sid).length;
    assert.ok(stuCount >= 50, `School ${sid} must have >= 50 students (got ${stuCount})`);
    assert.ok(feeCount >= 50, `School ${sid} must have >= 50 fee accounts (got ${feeCount})`);
    assert.ok(attCount >= 50, `School ${sid} must have >= 50 attendance records (got ${attCount})`);
  }

  // 2. Zero duplicate usernames across the entire user directory
  const seenUsernames = new Set<string>();
  for (const u of db.users) {
    assert.ok(u.username && u.username.trim().length > 0, `User ${u.email} must have a username`);
    const key = u.username.trim().toLowerCase();
    assert.equal(seenUsernames.has(key), false, `Duplicate username detected: ${key}`);
    seenUsernames.add(key);
  }

  // 3. Key demo school credentials verify cleanly with salted scrypt hashes
  const expectedCreds: Array<[string, string]> = [
    ['svm.admin', 'SvmAdmin@2026'],
    ['svm.principal', 'SvmPrincipal@2026'],
    ['svm.teacher', 'SvmTeacher@2026'],
    ['svm.accounts', 'SvmFees@2026'],
    ['svm.parent', 'SvmParent@2026'],
    ['svm.student', 'SvmStudent@2026'],
    ['dpa.principal', 'DpaPrincipal@2026'],
    ['dpa.admin', 'DpaAdmin@2026'],
    ['dpa.teacher', 'DpaTeacher@2026'],
    ['dpa.accounts', 'DpaFees@2026'],
    ['dpa.parent', 'DpaParent@2026'],
    ['dpa.student', 'DpaStudent@2026'],
    ['wisdom.director', 'Wisdom@2026'],
    ['shiv.principal', 'Shiv@2026'],
    ['shiv.teacher', 'ShivTeach@2026'],
    ['wisdom.head', 'Academy@2026'],
    ['wisdom.faculty', 'AcadTeach@2026'],
    ['xyz.principal', 'Xyz@2026'],
    ['xyz.teacher', 'XyzTeach@2026'],
    ['shiv.transport', 'Gate@2026'],
    ['wisdom.accounts', 'Fees@2026'],
  ];
  for (const [uname, pass] of expectedCreds) {
    const user = db.users.find((u) => (u.username || '').toLowerCase() === uname);
    assert.ok(user, `Demo user ${uname} must exist`);
    assert.ok(user.passwordHash, `Demo user ${uname} must have passwordHash`);
    assert.equal(verifyPassword(pass, user.passwordHash), true, `Password must verify for ${uname}`);
    assert.equal(user.accountStatus, 'Active', `Demo user ${uname} must be Active`);
  }

  // 4. UI login & change-password modals must NOT reveal 1st-login default passwords
  const loginModal = fs.readFileSync(
    path.resolve(process.cwd(), 'src', 'components', 'UnifiedLoginModal.tsx'),
    'utf-8',
  );
  const changePwdModal = fs.readFileSync(
    path.resolve(process.cwd(), 'src', 'components', 'ChangePasswordModal.tsx'),
    'utf-8',
  );
  assert.equal(loginModal.includes('1st-Login Default Password'), false, 'UnifiedLoginModal must not show 1st-Login Default Password');
  assert.equal(loginModal.includes('designation + 123'), false, 'UnifiedLoginModal must not reveal designation + 123');
  assert.equal(changePwdModal.includes('getDefaultDesignationPassword'), false, 'ChangePasswordModal must not leak default designation password');
});
