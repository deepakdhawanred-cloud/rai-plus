import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  canReadLearningPortalDoc,
  canWriteLearningPortalDoc,
  computeLearningPortalRestrictions,
  deriveDefaultSectionsForSchool,
  isValidLearningPortalDocPath,
  mapRaiRoleToPortalRole,
  parseClassSection,
} from './learningPortalRoutes.ts';
import type { StudentRecord, TimetableSlot, UserAccount } from '../src/types';

test('Learning Portal & Quick Revise Lab static asset bundle integrity: 233 chapters, 234 visual packs, 3D viewer, Quick Revise Games + 11 Sim Labs, and RaiPlusBridge', () => {
  const portalDir = path.resolve(process.cwd(), 'public', 'learning-portal');
  assert.ok(fs.existsSync(path.join(portalDir, 'index.html')), 'index.html must exist');
  assert.ok(fs.existsSync(path.join(portalDir, 'engine.js')), 'engine.js must exist');
  assert.ok(fs.existsSync(path.join(portalDir, 'plan.js')), 'plan.js must exist');
  assert.ok(fs.existsSync(path.join(portalDir, 'raiplus-bridge.js')), 'raiplus-bridge.js must exist');
  assert.ok(fs.existsSync(path.join(portalDir, 'lib', 'mol3d.js')), 'lib/mol3d.js must exist');
  assert.ok(fs.existsSync(path.join(portalDir, 'ui', 'fun.css')), 'ui/fun.css must exist');
  assert.ok(fs.existsSync(path.join(portalDir, 'ui', 'fun.js')), 'ui/fun.js must exist');
  assert.ok(fs.existsSync(path.join(portalDir, 'vis', 'index.js')), 'vis/index.js must exist');
  assert.ok(fs.existsSync(path.join(portalDir, 'content', 'all.js')), 'content/all.js must exist');

  const html = fs.readFileSync(path.join(portalDir, 'index.html'), 'utf-8');
  const bridgeIdx = html.indexOf('src="raiplus-bridge.js');
  const engineIdx = html.indexOf('src="engine.js');
  assert.ok(bridgeIdx > 0, 'index.html must load raiplus-bridge.js');
  assert.ok(engineIdx > bridgeIdx, 'raiplus-bridge.js must load before engine.js');
  assert.ok(html.includes('content/all.js'), 'index.html must load content/all.js');
  assert.ok(html.includes('ui/fun.css'), 'index.html must load ui/fun.css');
  assert.ok(html.includes('ui/fun.js'), 'index.html must load ui/fun.js');

  const allBundle = fs.readFileSync(path.join(portalDir, 'content', 'all.js'), 'utf-8');
  const registeredCount = (allBundle.match(/RP\.register\(\{key:'/g) || []).length;
  assert.ok(registeredCount >= 233, `Expected >= 233 chapters in content/all.js, got ${registeredCount}`);

  const vpFiles = fs
    .readdirSync(path.join(portalDir, 'vp'))
    .filter((f) => f.endsWith('.js'));
  assert.equal(vpFiles.length, 234, 'All 234 interactive visual packs (vp/*.js) must be present');

  const visDir = path.join(portalDir, 'vis');
  let visualHtmlCount = 0;
  for (const entry of fs.readdirSync(visDir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      const subFiles = fs
        .readdirSync(path.join(visDir, entry.name))
        .filter((f) => f.endsWith('.html'));
      visualHtmlCount += subFiles.length;
    }
  }
  assert.equal(visualHtmlCount, 394, 'All 394 interactive visual HTML files must be present');

  // Verify merged Quick Revise · Study Games + Lab static bundle
  const qrDir = path.resolve(process.cwd(), 'public', 'quick-revise');
  for (const rel of ['index.html', 'styles.css', 'lab.css', 'core.js', 'engine.js', 'lab.js', 'remix.js', 'i18n.js']) {
    assert.ok(fs.existsSync(path.join(qrDir, rel)), `public/quick-revise/${rel} must exist`);
  }
  const simFiles = fs.readdirSync(qrDir).filter((f) => /^sims(-\d+)?\.js$/.test(f));
  assert.equal(simFiles.length, 11, 'All 11 Quick Revise simulation packs (sims.js..sims-11.js) must be present');
  const qrDataFiles = fs.readdirSync(path.join(qrDir, 'data')).filter((f) => f.endsWith('.js'));
  assert.equal(qrDataFiles.length, 18, 'All 18 Quick Revise class & subject data packs must be present');
  const qrHtml = fs.readFileSync(path.join(qrDir, 'index.html'), 'utf-8');
  assert.ok(qrHtml.includes('Quick Revise · Study Games + Lab'), 'Quick Revise index.html must carry full Study Games + Lab title');

  // Verify optimized Chapter Storyboards bundle (48 unpacked animated chapters + Class 10 Revision Hub)
  const sbDir = path.resolve(process.cwd(), 'public', 'storyboards');
  assert.ok(fs.existsSync(path.join(sbDir, 'manifest.json')), 'public/storyboards/manifest.json must exist');
  assert.ok(fs.existsSync(path.join(sbDir, 'class10-revision-hub.html')), 'public/storyboards/class10-revision-hub.html must exist');
  const sbManifest = JSON.parse(fs.readFileSync(path.join(sbDir, 'manifest.json'), 'utf-8')) as {
    totalAnimatedChapters: number;
    collections: Array<{ slug: string; chapters: Array<{ url: string }> }>;
  };
  assert.equal(sbManifest.totalAnimatedChapters, 48, 'All 48 animated Class 11-12 storyboards must be indexed');
  for (const col of sbManifest.collections) {
    for (const ch of col.chapters) {
      const rel = ch.url.replace(/^\/storyboards\//, '');
      assert.ok(fs.existsSync(path.join(sbDir, rel)), `Storyboard file ${rel} must exist`);
    }
  }

  // Verify Unified Master Chapter Catalog merges lessons + storyboards in one place
  const unifiedPath = path.join(portalDir, 'unified-catalog.json');
  assert.ok(fs.existsSync(unifiedPath), 'public/learning-portal/unified-catalog.json must exist');
  const unified = JSON.parse(fs.readFileSync(unifiedPath, 'utf-8')) as {
    totalChapters: number;
    totalLessons: number;
    totalStoryboards: number;
  };
  assert.ok(unified.totalChapters >= 270, `Expected >= 270 unified chapters, got ${unified.totalChapters}`);
  assert.ok(unified.totalLessons >= 233, `Expected >= 233 lessons, got ${unified.totalLessons}`);
  assert.equal(unified.totalStoryboards, 48, 'All 48 animated storyboards must be linked in unified-catalog.json');
});

test('Learning Portal role mapping and path validation enforce strict boundaries', () => {
  assert.equal(mapRaiRoleToPortalRole('super_admin'), 'admin');
  assert.equal(mapRaiRoleToPortalRole('school_admin'), 'admin');
  assert.equal(mapRaiRoleToPortalRole('principal'), 'admin');
  assert.equal(mapRaiRoleToPortalRole('coordinator'), 'admin');
  assert.equal(mapRaiRoleToPortalRole('teacher'), 'teacher');
  assert.equal(mapRaiRoleToPortalRole('student'), 'student');
  assert.equal(mapRaiRoleToPortalRole('parent'), 'student');

  assert.equal(isValidLearningPortalDocPath('config/school'), true);
  assert.equal(isValidLearningPortalDocPath('coverage/10-A'), true);
  assert.equal(isValidLearningPortalDocPath('settings/10sci04'), true);
  assert.equal(isValidLearningPortalDocPath('profiles/u-stu-1'), true);
  assert.equal(isValidLearningPortalDocPath('progress/u-stu-1'), true);

  assert.equal(isValidLearningPortalDocPath('../etc/passwd'), false);
  assert.equal(isValidLearningPortalDocPath('config/other'), false);
  assert.equal(isValidLearningPortalDocPath('progress/u1/nested'), false);
  assert.equal(isValidLearningPortalDocPath('unknown/abc'), false);
});

test('Learning Portal RBAC isolates student progress, teacher syllabus controls, and admin school setup', () => {
  const admin = { id: 'u-admin', role: 'principal' as const };
  const teacher = { id: 'u-teach', role: 'teacher' as const };
  const studentA = { id: 'u-stu-a', role: 'student' as const };

  // School setup: admin write only; everyone can read
  assert.equal(canReadLearningPortalDoc(studentA, 'config/school'), true);
  assert.equal(canWriteLearningPortalDoc(admin, 'config/school'), true);
  assert.equal(canWriteLearningPortalDoc(teacher, 'config/school'), false);
  assert.equal(canWriteLearningPortalDoc(studentA, 'config/school'), false);

  // Syllabus coverage & lesson format settings: admin + teacher write; student read only
  assert.equal(canReadLearningPortalDoc(studentA, 'coverage/10-A'), true);
  assert.equal(canReadLearningPortalDoc(studentA, 'settings/10sci04'), true);
  assert.equal(canWriteLearningPortalDoc(teacher, 'coverage/10-A'), true);
  assert.equal(canWriteLearningPortalDoc(teacher, 'settings/10sci04'), true);
  assert.equal(canWriteLearningPortalDoc(studentA, 'coverage/10-A'), false);
  assert.equal(canWriteLearningPortalDoc(studentA, 'settings/10sci04'), false);

  // Student progress & profile: self read/write; blocked from peers; staff can read
  assert.equal(canReadLearningPortalDoc(studentA, 'progress/u-stu-a'), true);
  assert.equal(canWriteLearningPortalDoc(studentA, 'progress/u-stu-a'), true);
  assert.equal(canReadLearningPortalDoc(studentA, 'progress/u-stu-b'), false);
  assert.equal(canWriteLearningPortalDoc(studentA, 'progress/u-stu-b'), false);
  assert.equal(canReadLearningPortalDoc(teacher, 'progress/u-stu-b'), true);
  assert.equal(canWriteLearningPortalDoc(teacher, 'progress/u-stu-b'), false);
  assert.equal(canWriteLearningPortalDoc(admin, 'progress/u-stu-b'), true);
});

test('deriveDefaultSectionsForSchool populates all Classes 6–12 from school students', () => {
  assert.deepEqual(parseClassSection('Class 10-B'), { cls: '10', section: 'B' });
  assert.deepEqual(parseClassSection('7 A'), { cls: '7', section: 'A' });
  assert.deepEqual(parseClassSection('12-Sci'), { cls: '12', section: 'SCI' });

  const students = [
    { classSection: 'Class 6-A' },
    { classSection: 'Class 6-B' },
    { classSection: 'Class 10-C' },
  ] as StudentRecord[];

  const sections = deriveDefaultSectionsForSchool(students);
  assert.deepEqual(sections['6'], ['A', 'B']);
  assert.deepEqual(sections['7'], ['A']);
  assert.deepEqual(sections['8'], ['A']);
  assert.deepEqual(sections['9'], ['A']);
  assert.deepEqual(sections['10'], ['C']);
  assert.deepEqual(sections['11'], ['A']);
  assert.deepEqual(sections['12'], ['A']);
});

test('computeLearningPortalRestrictions enforces automatic role switching with strict class & write boundaries', () => {
  const linkedStudent = {
    id: 'stu-6a-1',
    name: 'Aarav Sharma',
    classSection: '6-A',
    rollNo: '14',
  } as StudentRecord;

  const principalR = computeLearningPortalRestrictions({
    user: { id: 'u-p', role: 'principal', name: 'Dr. Deepak Dhawan' } as UserAccount,
  });
  assert.equal(principalR.portalRole, 'admin');
  assert.equal(principalR.canAccessSetup, true);
  assert.equal(principalR.canAccessMonitor, true);
  assert.equal(principalR.allowedClasses.length, 7);
  assert.deepEqual(principalR.allowedPreviewRoles, ['admin', 'teacher', 'student']);

  const teacherR = computeLearningPortalRestrictions({
    user: { id: 'u-t', role: 'teacher', name: 'Neha Verma', subjectSpecialty: 'Science' } as UserAccount,
    schoolTimetable: [
      { id: 't1', classSection: '9-A', teacherName: 'Neha Verma', subject: 'Science' } as TimetableSlot,
      { id: 't2', classSection: '10-A', teacherName: 'Neha Verma', subject: 'Science' } as TimetableSlot,
    ],
  });
  assert.equal(teacherR.portalRole, 'teacher');
  assert.equal(teacherR.canAccessSetup, false, 'Teachers must never access School Setup');
  assert.equal(teacherR.canAccessMonitor, true);
  assert.deepEqual(teacherR.allowedPreviewRoles, ['teacher', 'student']);
  assert.deepEqual(teacherR.allowedClasses, ['9', '10']);

  const studentR = computeLearningPortalRestrictions({
    user: { id: 'u-s', role: 'student', name: 'Aarav Sharma' } as UserAccount,
    linkedStudent,
  });
  assert.equal(studentR.portalRole, 'student');
  assert.equal(studentR.canSwitchViewAs, false, 'Students must not get a Viewing-as switcher');
  assert.equal(studentR.lockedClass, '6');
  assert.equal(studentR.lockedSection, 'A');
  assert.deepEqual(studentR.allowedClasses, ['6']);
  assert.equal(studentR.profileLockedByErp, true);
  assert.equal(studentR.readOnly, false);

  const parentR = computeLearningPortalRestrictions({
    user: { id: 'u-par', role: 'parent', name: 'Rajesh Sharma' } as UserAccount,
    linkedStudent,
  });
  assert.equal(parentR.portalRole, 'student');
  assert.equal(parentR.readOnly, true, 'Parents must be strictly read-only');
  assert.equal(parentR.canSwitchViewAs, false);
  assert.equal(parentR.defaultHash, '#me');
  assert.deepEqual(parentR.allowedClasses, ['6']);
  assert.equal(
    canWriteLearningPortalDoc({ id: 'u-par', role: 'parent' }, 'progress/u-par'),
    false,
    'Backend must block parent writes',
  );

  // Independent Adult / Student Hub Account: strictly locked to their particular class (e.g., Class 11), isolated from school setup & monitor!
  const independentR = computeLearningPortalRestrictions({
    user: {
      id: 'usr-ind-adult-1',
      role: 'independent_student',
      name: 'Trial Live Student',
      schoolId: null,
      designation: 'Independent Student (Class 11)',
    } as UserAccount,
    independentClassLevel: 'Class 11 (Science)',
  });
  assert.equal(independentR.portalRole, 'student');
  assert.equal(independentR.lockedClass, '11');
  assert.deepEqual(independentR.allowedClasses, ['11']);
  assert.equal(independentR.profileLockedByErp, true);
  assert.equal(independentR.readOnly, false);
  assert.equal(independentR.canAccessMonitor, false);
  assert.equal(independentR.canAccessSetup, false);
  assert.equal(
    canWriteLearningPortalDoc({ id: 'usr-ind-adult-1', role: 'independent_student' }, 'progress/usr-ind-adult-1'),
    true,
    'Independent student can save their own Class Learning Hub progress',
  );
  assert.equal(
    canWriteLearningPortalDoc({ id: 'usr-ind-adult-1', role: 'independent_student' }, 'config/school'),
    false,
    'Independent student cannot modify school configuration',
  );
});
