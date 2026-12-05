import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDefaultBrandingForSchool,
  buildDefaultCertificateCategories,
  buildDefaultCertificateTemplates,
} from './ecertificateRoutes.ts';
import {
  createInitialRbacGovernanceState,
  hasRbacPermission,
  canUserAccessWorkspaceTab,
} from '../src/utils/rbacPermissionEngine.ts';
import { buildZipBlob } from '../src/utils/ecertificateRenderer.ts';
import { createInitialDatabase } from './seedData.ts';

test('School branding loads VIS official crest & READ | LEAD | SUCCEED for VIS and NEVER leaks VIS logo to other schools', () => {
  const db = createInitialDatabase();
  const visSchool = db.schools.find((s) => /virat/i.test(s.name) || s.id.toLowerCase().includes('vis'));
  const otherSchool = db.schools.find((s) => !/virat/i.test(s.name) && !s.id.toLowerCase().includes('vis'));

  assert.ok(visSchool, 'VIS school must exist in seed DB');
  assert.ok(otherSchool, 'Another non-VIS school must exist in seed DB');

  const visBrand = buildDefaultBrandingForSchool(visSchool, db);
  assert.equal(visBrand.logoUrl, '/assets/schools/vis/vis-logo.png');
  assert.equal(visBrand.tagline, 'READ | LEAD | SUCCEED');

  const otherBrand = buildDefaultBrandingForSchool(otherSchool, db);
  assert.notEqual(otherBrand.logoUrl, '/assets/schools/vis/vis-logo.png');
  assert.notEqual(otherBrand.tagline, 'READ | LEAD | SUCCEED');
  assert.equal(otherBrand.schoolId, otherSchool.id);
});

test('Template library provides 12 distinct templates and 14 default achievement categories', () => {
  const templates = buildDefaultCertificateTemplates();
  const categories = buildDefaultCertificateCategories();

  assert.equal(templates.length, 12);
  assert.ok(templates.some((t) => t.orientation === 'landscape'));
  assert.ok(templates.some((t) => t.orientation === 'portrait'));
  assert.equal(categories.length, 14);
  assert.ok(categories.some((c) => c.name === 'Participation Certificate'));
  assert.ok(categories.some((c) => c.name === 'First Position'));
  assert.ok(categories.some((c) => c.name === 'Gold Medal'));
  assert.ok(categories.some((c) => c.name === 'Leadership Award'));
});

test('E-Certificate RBAC permissions enforce Principal approval, Coordinator bulk, Family My Certificates & COO default-deny', () => {
  const policy = createInitialRbacGovernanceState();

  const coo = { role: 'super_admin' as const, isPlatformCoo: true };
  assert.equal(hasRbacPermission(coo, 'ecertificates.view', policy), false);
  assert.equal(canUserAccessWorkspaceTab(coo, 'ecertificate_studio', null, policy), false);

  const principal = { role: 'principal' as const };
  assert.equal(hasRbacPermission(principal, 'ecertificates.approve', policy), true);
  assert.equal(hasRbacPermission(principal, 'ecertificates.branding', policy), true);
  assert.equal(hasRbacPermission(principal, 'ecertificates.revoke', policy), true);

  const coordinator = { role: 'coordinator' as const };
  assert.equal(hasRbacPermission(coordinator, 'ecertificates.bulk', policy), true);
  assert.equal(hasRbacPermission(coordinator, 'ecertificates.approve', policy), false);

  const student = { role: 'student' as const };
  const parent = { role: 'parent' as const };
  assert.equal(hasRbacPermission(student, 'ecertificates.view', policy), true);
  assert.equal(hasRbacPermission(student, 'ecertificates.create', policy), false);
  assert.equal(hasRbacPermission(parent, 'ecertificates.view', policy), true);
  assert.equal(hasRbacPermission(parent, 'ecertificates.approve', policy), false);
});

test('Zero-dependency bulk ZIP builder produces a valid PKZIP binary archive', async () => {
  const blob = buildZipBlob([
    { name: '10-A/VIS-CERT-1.png', data: new TextEncoder().encode('PNGDATA1') },
    { name: '10-A/VIS-CERT-2.png', data: new TextEncoder().encode('PNGDATA2') },
  ]);
  const bytes = new Uint8Array(await blob.arrayBuffer());
  assert.equal(bytes[0], 0x50); // 'P'
  assert.equal(bytes[1], 0x4b); // 'K'
  assert.equal(bytes[2], 0x03);
  assert.equal(bytes[3], 0x04);
  assert.ok(bytes.length > 100);
});
