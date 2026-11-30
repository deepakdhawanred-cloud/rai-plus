import type {
  AttendanceRecord,
  FeeLedgerAccount,
  FeeMonthKey,
  StudentRecord,
  StudentTransportAllocation,
  TransportDailyAttendanceRecord,
  UserAccount,
} from '../src/types';
import type { DatabaseState } from './seedData.ts';
import { hashPassword, verifyPassword } from './security.ts';
import { WISDOM_ALL_SCHOOL_IDS, WISDOM_SCHOOL_IDS } from './wisdomGroupSeed.ts';

const FEE_MONTH_KEYS: FeeMonthKey[] = [
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
  'January',
  'February',
  'March',
];

const FIRST_NAMES_M = [
  'Aarav', 'Vihaan', 'Vivaan', 'Aditya', 'Arjun', 'Reyansh', 'Atharv', 'Kabir',
  'Rohan', 'Devansh', 'Harsh', 'Pranav', 'Nikhil', 'Samar', 'Yash', 'Karan',
  'Lakshay', 'Rudra', 'Shaurya', 'Parth', 'Ritvik', 'Manav', 'Tushar', 'Gaurav',
  'Deepak', 'Mohit', 'Sahil', 'Ankit', 'Piyush', 'Kartik',
];

const FIRST_NAMES_F = [
  'Ananya', 'Diya', 'Aadhya', 'Kavya', 'Navya', 'Ishita', 'Saanvi', 'Myra',
  'Tanvi', 'Riya', 'Prisha', 'Meera', 'Niharika', 'Palak', 'Sneha', 'Simran',
  'Nandini', 'Muskan', 'Shruti', 'Kriti', 'Vanshika', 'Bhavya', 'Chahat', 'Jiya',
  'Khushi', 'Lavanya', 'Manya', 'Pari', 'Sanya', 'Tanya',
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Malik', 'Hooda', 'Deswal', 'Lather', 'Kundu', 'Panghal',
  'Nain', 'Redhu', 'Gill', 'Dhull', 'Dahiya', 'Sangwan', 'Ahlawat', 'Chaudhary',
  'Beniwal', 'Rana', 'Goyal', 'Aggarwal', 'Bansal', 'Jindal', 'Singla', 'Mittal',
  'Kamboj', 'Saini', 'Yadav', 'Punia', 'Mor', 'Bhardwaj',
];

const FATHER_FIRST_NAMES = [
  'Rajesh', 'Suresh', 'Mahesh', 'Ramesh', 'Naresh', 'Dinesh', 'Mukesh', 'Satish',
  'Virender', 'Surender', 'Narender', 'Devender', 'Pawan', 'Sanjay', 'Vijay', 'Ajay',
  'Manoj', 'Vinod', 'Anil', 'Sunil', 'Ashok', 'Rakesh', 'Pradeep', 'Sandeep',
  'Harish', 'Jagdish', 'Kuldeep', 'Ravinder', 'Balwan', 'Krishan',
];

const HOUSES = ['Arjuna', 'Chanakya', 'Tagore', 'Vivekananda'];

interface DemoSchoolSeedSpec {
  schoolId: string;
  slug: string;
  admPrefix: string;
  city: string;
  localities: string[];
  classes: string[];
  perMonthInr: number;
  phonePrefix: string;
  gateReaderLabel: string;
  targetMinStudents: number;
}

const DEMO_SCHOOL_SPECS: DemoSchoolSeedSpec[] = [
  {
    schoolId: 'school-svm-kk',
    slug: 'svm',
    admPrefix: 'SVM-2026',
    city: 'Kurukshetra',
    localities: ['Sector 7, Kurukshetra', 'Sector 13, Kurukshetra', 'Thanesar Main Road, Kurukshetra', 'Pipli Road, Kurukshetra', 'Model Town, Kurukshetra'],
    classes: ['1-A', '2-A', '3-A', '4-A', '5-A', '6-A', '7-A', '8-A', '9-A', '10-A', '11-Sci', '12-Sci'],
    perMonthInr: 4000,
    phonePrefix: '+91-98121',
    gateReaderLabel: 'SVM Main Gate RFID',
    targetMinStudents: 55,
  },
  {
    schoolId: 'school-dpa-knl',
    slug: 'dpa',
    admPrefix: 'DPA-2026',
    city: 'Karnal',
    localities: ['Sector 12, Karnal', 'Model Town, Karnal', 'Urban Estate Sector 6, Karnal', 'Kunjpura Road, Karnal', 'Sector 9, Karnal'],
    classes: ['1-A', '2-A', '3-A', '4-A', '5-A', '6-A', '7-A', '8-A', '9-A', '10-A', '11-Com', '12-Sci'],
    perMonthInr: 4200,
    phonePrefix: '+91-98122',
    gateReaderLabel: 'DPA Gate RFID #1',
    targetMinStudents: 55,
  },
  {
    schoolId: WISDOM_SCHOOL_IDS.shiv,
    slug: 'shiv',
    admPrefix: 'SHIV-2026',
    city: 'Jind',
    localities: ['Urban Estate Sector 7, Jind', 'Gohana Road, Jind', 'Gatauli Main Road, Julana, Jind', 'Safidon Road, Jind', 'HUDA Sector 8, Jind'],
    classes: ['1-A', '2-A', '3-A', '4-A', '5-A', '6-A', '7-A', '8-A', '9-A', '10-A', '11-Sci', '12-Sci'],
    perMonthInr: 3800,
    phonePrefix: '+91-98123',
    gateReaderLabel: 'Shiv Sr. Sec. Gate RFID #1',
    targetMinStudents: 55,
  },
  {
    schoolId: WISDOM_SCHOOL_IDS.academy,
    slug: 'acad',
    admPrefix: 'WVA-2026',
    city: 'Jind',
    localities: ['HUDA Sector 9, Jind', 'Defence Colony, Jind', 'SCO 138 Urban Estate, Jind', 'Rohtak Road, Jind', 'Patiala Chowk, Jind'],
    classes: ['IIT-JEE Batch A', 'IIT-JEE Batch B', 'NEET Batch A', 'NEET Batch B', 'NDA Target Batch', 'Foundation 10th'],
    perMonthInr: 7500,
    phonePrefix: '+91-98124',
    gateReaderLabel: 'Wisdom Academy Reception RFID',
    targetMinStudents: 55,
  },
  {
    schoolId: WISDOM_SCHOOL_IDS.xyz,
    slug: 'xyz',
    admPrefix: 'XYZ-2026',
    city: 'Jind',
    localities: ['Hansi Road, Jind', 'Scheme No. 5, Jind', 'Safidon Road, Jind', 'Patiala Chowk, Jind', 'Jind City Centre'],
    classes: ['1-A', '2-A', '3-A', '4-A', '5-A', '6-A', '7-A', '8-A', '9-A', '10-A'],
    perMonthInr: 3300,
    phonePrefix: '+91-98125',
    gateReaderLabel: 'XYZ Main Gate Reader',
    targetMinStudents: 55,
  },
];

interface DemoCredentialSpec {
  id: string;
  schoolId: string;
  groupId?: string;
  authorizedSchoolIds?: string[];
  name: string;
  email: string;
  username: string;
  employeeId: string;
  phone: string;
  department: string;
  role: UserAccount['role'];
  designation: string;
  passwordPlain: string;
  linkedStudentIds?: string[];
  classTeacherOf?: string;
}

function getDemoCredentialSpecs(): DemoCredentialSpec[] {
  return [
    // Saraswati Vidya Mandir, Kurukshetra (school-svm-kk)
    {
      id: 'usr-svm-admin',
      schoolId: 'school-svm-kk',
      name: 'Rajiv Bansal',
      email: 'admin@svm-kurukshetra.edu.in',
      username: 'svm.admin',
      employeeId: 'SVM-ADM-001',
      phone: '+91-9812100001',
      department: 'Administration',
      role: 'school_admin',
      designation: 'School Administrator',
      passwordPlain: 'SvmAdmin@2026',
    },
    {
      id: 'usr-svm-principal',
      schoolId: 'school-svm-kk',
      name: 'Dr. Meenakshi Sharma',
      email: 'principal@svm-kurukshetra.edu.in',
      username: 'svm.principal',
      employeeId: 'SVM-PRN-001',
      phone: '+91-9812100002',
      department: 'Leadership',
      role: 'principal',
      designation: 'Principal',
      passwordPlain: 'SvmPrincipal@2026',
    },
    {
      id: 'usr-svm-coord',
      schoolId: 'school-svm-kk',
      name: 'Anurag Verma',
      email: 'coordinator@svm-kurukshetra.edu.in',
      username: 'svm.coordinator',
      employeeId: 'SVM-CRD-001',
      phone: '+91-9812100003',
      department: 'Academics',
      role: 'coordinator',
      designation: 'Academic Coordinator',
      passwordPlain: 'SvmCoord@2026',
    },
    {
      id: 'usr-svm-teacher',
      schoolId: 'school-svm-kk',
      name: 'Kavita Sharma',
      email: 'kavita.sharma@svm-kurukshetra.edu.in',
      username: 'svm.teacher',
      employeeId: 'SVM-TCH-001',
      phone: '+91-9812100004',
      department: 'Teaching Faculty',
      role: 'teacher',
      designation: 'Senior Class Teacher',
      passwordPlain: 'SvmTeacher@2026',
    },
    {
      id: 'usr-svm-accounts',
      schoolId: 'school-svm-kk',
      name: 'Nitin Garg',
      email: 'accounts@svm-kurukshetra.edu.in',
      username: 'svm.accounts',
      employeeId: 'SVM-ACC-001',
      phone: '+91-9812100005',
      department: 'Accounts & Fee Desk',
      role: 'accountant',
      designation: 'School Accountant',
      passwordPlain: 'SvmFees@2026',
    },
    {
      id: 'usr-svm-parent',
      schoolId: 'school-svm-kk',
      name: 'Suresh Mehta',
      email: 'suresh.mehta@parent.in',
      username: 'svm.parent',
      employeeId: 'SVM-PAR-001',
      phone: '+91-9812100006',
      department: 'Parent Portal',
      role: 'parent',
      designation: 'Parent',
      passwordPlain: 'SvmParent@2026',
      linkedStudentIds: ['stu-svm-1', 'stu-demo-svm-01'],
    },
    {
      id: 'usr-svm-student',
      schoolId: 'school-svm-kk',
      name: 'Aarav Mehta',
      email: 'aarav.mehta@svm-kurukshetra.edu.in',
      username: 'svm.student',
      employeeId: 'SVM-STU-001',
      phone: '+91-9812100007',
      department: 'Student Portal',
      role: 'student',
      designation: 'Student',
      passwordPlain: 'SvmStudent@2026',
      linkedStudentIds: ['stu-svm-1', 'stu-demo-svm-01'],
    },

    // Doaba Public Academy, Karnal (school-dpa-knl)
    {
      id: 'usr-dpa-principal',
      schoolId: 'school-dpa-knl',
      name: 'Harpreet Kaur Gill',
      email: 'principal@doabapublic.edu.in',
      username: 'dpa.principal',
      employeeId: 'DPA-PRN-001',
      phone: '+91-9812200001',
      department: 'Leadership',
      role: 'principal',
      designation: 'Principal',
      passwordPlain: 'DpaPrincipal@2026',
    },
    {
      id: 'usr-dpa-admin',
      schoolId: 'school-dpa-knl',
      name: 'Gurpreet Singh',
      email: 'admin@doabapublic.edu.in',
      username: 'dpa.admin',
      employeeId: 'DPA-ADM-001',
      phone: '+91-9812200002',
      department: 'Administration',
      role: 'school_admin',
      designation: 'School Administrator',
      passwordPlain: 'DpaAdmin@2026',
    },
    {
      id: 'usr-dpa-teacher',
      schoolId: 'school-dpa-knl',
      name: 'Simranjeet Kaur',
      email: 'teacher@doabapublic.edu.in',
      username: 'dpa.teacher',
      employeeId: 'DPA-TCH-001',
      phone: '+91-9812200003',
      department: 'Teaching Faculty',
      role: 'teacher',
      designation: 'Class Teacher',
      passwordPlain: 'DpaTeacher@2026',
      classTeacherOf: '10-A',
    },
    {
      id: 'usr-dpa-accounts',
      schoolId: 'school-dpa-knl',
      name: 'Manpreet Arora',
      email: 'accounts@doabapublic.edu.in',
      username: 'dpa.accounts',
      employeeId: 'DPA-ACC-001',
      phone: '+91-9812200004',
      department: 'Accounts & Fee Desk',
      role: 'accountant',
      designation: 'School Accountant',
      passwordPlain: 'DpaFees@2026',
    },
    {
      id: 'usr-dpa-parent',
      schoolId: 'school-dpa-knl',
      name: 'Rajinder Kamboj',
      email: 'parent@doabapublic.edu.in',
      username: 'dpa.parent',
      employeeId: 'DPA-PAR-001',
      phone: '+91-9812200005',
      department: 'Parent Portal',
      role: 'parent',
      designation: 'Parent',
      passwordPlain: 'DpaParent@2026',
      linkedStudentIds: ['stu-demo-dpa-01'],
    },
    {
      id: 'usr-dpa-student',
      schoolId: 'school-dpa-knl',
      name: 'Aarav Kamboj',
      email: 'student@doabapublic.edu.in',
      username: 'dpa.student',
      employeeId: 'DPA-STU-001',
      phone: '+91-9812200006',
      department: 'Student Portal',
      role: 'student',
      designation: 'Student',
      passwordPlain: 'DpaStudent@2026',
      linkedStudentIds: ['stu-demo-dpa-01'],
    },

    // Additional Teaching Faculty for Wisdom Vidyapeeth Group (Jind)
    {
      id: 'usr-wvg-shiv-teacher',
      schoolId: WISDOM_SCHOOL_IDS.shiv,
      groupId: 'grp-wisdom-vidyapeeth-jind',
      authorizedSchoolIds: [WISDOM_SCHOOL_IDS.shiv],
      name: 'Sunil Deswal',
      email: 'teacher@shivsrsecjind.in',
      username: 'shiv.teacher',
      employeeId: 'WVG-SHIV-TCH01',
      phone: '+91-9812300011',
      department: 'Teaching Faculty',
      role: 'teacher',
      designation: 'Senior Class Teacher',
      passwordPlain: 'ShivTeach@2026',
      classTeacherOf: '10-A',
    },
    {
      id: 'usr-wvg-acad-faculty',
      schoolId: WISDOM_SCHOOL_IDS.academy,
      groupId: 'grp-wisdom-vidyapeeth-jind',
      authorizedSchoolIds: [WISDOM_SCHOOL_IDS.academy],
      name: 'Dr. Amit Panghal',
      email: 'faculty@wisdomacademyjind.in',
      username: 'wisdom.faculty',
      employeeId: 'WVG-ACAD-FAC01',
      phone: '+91-9812400011',
      department: 'IIT-JEE / NEET Faculty',
      role: 'teacher',
      designation: 'Senior Physics Faculty',
      passwordPlain: 'AcadTeach@2026',
      classTeacherOf: 'IIT-JEE Batch A',
    },
    {
      id: 'usr-wvg-xyz-teacher',
      schoolId: WISDOM_SCHOOL_IDS.xyz,
      groupId: 'grp-wisdom-vidyapeeth-jind',
      authorizedSchoolIds: [WISDOM_SCHOOL_IDS.xyz],
      name: 'Pooja Hooda',
      email: 'teacher@xyzschooljind.in',
      username: 'xyz.teacher',
      employeeId: 'WVG-XYZ-TCH01',
      phone: '+91-9812500011',
      department: 'Teaching Faculty',
      role: 'teacher',
      designation: 'Class Teacher',
      passwordPlain: 'XyzTeach@2026',
      classTeacherOf: '9-A',
    },
  ];
}

function getSchoolSlugForUsername(schoolId: string | null | undefined): string {
  if (!schoolId) return 'hq';
  if (schoolId === 'school-vis-jjr') return 'vis';
  if (schoolId === 'school-svm-kk') return 'svm';
  if (schoolId === 'school-dpa-knl') return 'dpa';
  if (schoolId === WISDOM_SCHOOL_IDS.shiv) return 'shiv';
  if (schoolId === WISDOM_SCHOOL_IDS.academy) return 'wva';
  if (schoolId === WISDOM_SCHOOL_IDS.xyz) return 'xyz';
  return schoolId.replace(/^school-/, '').replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 6) || 'sch';
}

/**
 * Guarantees every user in db.users has an Active accountStatus (if unset)
 * and a globally unique lowercase username (zero collisions across schools).
 */
export function ensureUniqueUsernames(db: DatabaseState): boolean {
  let changed = false;
  const used = new Set<string>();

  for (const u of db.users || []) {
    if (!u.accountStatus) {
      u.accountStatus = 'Active';
      changed = true;
    }

    const rawBase = (
      u.username ||
      (u.email ? u.email.split('@')[0] : u.id)
    )
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '.');

    let candidate = rawBase || u.id.toLowerCase();
    if (used.has(candidate)) {
      const slug = getSchoolSlugForUsername(u.schoolId);
      const prefixed = candidate.startsWith(`${slug}.`) ? candidate : `${slug}.${candidate}`;
      candidate = prefixed;
      let suffix = 2;
      while (used.has(candidate)) {
        candidate = `${prefixed}.${suffix}`;
        suffix += 1;
      }
    }

    if (u.username !== candidate) {
      u.username = candidate;
      changed = true;
    }
    used.add(candidate);
  }

  return changed;
}

/**
 * Seeds at least 55 realistic students (plus Fee Ledger Accounts, School In/Out Attendance,
 * and Bus Allocations/Boarding) into every demo school and ensures verified hashed credentials
 * exist for all demo schools.
 */
export function ensureDemoSchoolsPopulated(db: DatabaseState): boolean {
  let changed = false;
  const nowIso = new Date().toISOString();
  const today = nowIso.slice(0, 10);

  if (!Array.isArray(db.students)) db.students = [];
  if (!Array.isArray(db.feeAccounts)) db.feeAccounts = [];
  if (!Array.isArray(db.attendance)) db.attendance = [];
  if (!Array.isArray(db.studentTransportAllocations)) db.studentTransportAllocations = [];
  if (!Array.isArray(db.transportAttendance)) db.transportAttendance = [];
  if (!Array.isArray(db.users)) db.users = [];

  // 1. Clean up any stray smoke-test user left in local .data/
  const beforeLen = db.users.length;
  db.users = db.users.filter((u) => !/^sunil\.jind\.\d+@shivsrsecjind\.in$/i.test(u.email || ''));
  if (db.users.length !== beforeLen) {
    changed = true;
  }

  // 2. Seed 55 realistic students + fees + attendance + transport for every demo school
  const existingStudentIds = new Set(db.students.map((s) => s.id));
  const existingFeeStudentIds = new Set(db.feeAccounts.map((f) => `${f.schoolId}::${f.studentId}`));
  const existingAttKeys = new Set(db.attendance.map((a) => `${a.studentId}::${a.date}`));
  const existingAllocStudentIds = new Set(db.studentTransportAllocations.map((a) => a.studentId));
  const existingBusAttIds = new Set(db.transportAttendance.map((t) => t.id));

  for (let specIdx = 0; specIdx < DEMO_SCHOOL_SPECS.length; specIdx += 1) {
    const spec = DEMO_SCHOOL_SPECS[specIdx];
    const school = db.schools.find((s) => s.id === spec.schoolId);
    if (!school) continue;

    const schoolRoutes = (db.busRoutes || []).filter((r) => r.schoolId === spec.schoolId && r.active);
    const primaryRoute = schoolRoutes[0] || null;

    for (let i = 1; i <= spec.targetMinStudents; i += 1) {
      const idxStr = String(i).padStart(2, '0');
      const studentId = `stu-demo-${spec.slug}-${idxStr}`;
      const admNo = `${spec.admPrefix}-${String(200 + i)}`;
      const isFemale = (i + specIdx) % 2 === 1;
      const firstName = isFemale
        ? FIRST_NAMES_F[(i * 3 + specIdx * 5) % FIRST_NAMES_F.length]
        : FIRST_NAMES_M[(i * 3 + specIdx * 7) % FIRST_NAMES_M.length];
      const lastName = LAST_NAMES[(i * 5 + specIdx * 11) % LAST_NAMES.length];
      const fatherFirst = FATHER_FIRST_NAMES[(i * 7 + specIdx * 3) % FATHER_FIRST_NAMES.length];
      const studentName = `${firstName} ${lastName}`;
      const guardianName = `${fatherFirst} ${lastName}`;
      const phoneTail = String(10000 + specIdx * 1000 + i * 13).slice(-5);
      const guardianPhone = `${spec.phonePrefix}${phoneTail}`;
      const classSection = spec.classes[(i - 1) % spec.classes.length];
      const rollNo = String(((i - 1) % 30) + 1).padStart(2, '0');
      const locality = spec.localities[i % spec.localities.length];
      const house = HOUSES[(i + specIdx) % HOUSES.length];
      const attendancePct = 82 + ((i * 7 + specIdx * 3) % 17); // 82%..98%

      const yearlyDemandInr = spec.perMonthInr * 12;
      const paidMonthsCount = 5 + ((i + specIdx) % 5); // 5..9 months paid
      const paidAmountInr = paidMonthsCount * spec.perMonthInr;
      const balanceFeesInr = Math.max(0, yearlyDemandInr - paidAmountInr);

      if (!existingStudentIds.has(studentId)) {
        const student: StudentRecord = {
          id: studentId,
          schoolId: spec.schoolId,
          admissionNo: admNo,
          name: studentName,
          classSection,
          rollNo,
          house,
          guardianName,
          guardianPhone,
          address: locality,
          udiseStudentId: `UD-${admNo}`,
          haryanaMisId: `MIS-${admNo}`,
          attendancePct,
          feeBalanceInr: balanceFeesInr,
          totalFeeAnnualInr: yearlyDemandInr,
          reportApprovalStatus: 'Approved',
          formulaVersion: 'v2.0',
          documents: [],
          responsibilities: [],
          achievements: [],
          confidentialCounsellorNote: '',
        };
        db.students.push(student);
        existingStudentIds.add(studentId);
        changed = true;
      }

      // Fee Ledger Account
      const feeKey = `${spec.schoolId}::${studentId}`;
      if (!existingFeeStudentIds.has(feeKey)) {
        const monthlyPaidInr = {} as Record<FeeMonthKey, number>;
        for (let m = 0; m < FEE_MONTH_KEYS.length; m += 1) {
          monthlyPaidInr[FEE_MONTH_KEYS[m]] = m < paidMonthsCount ? spec.perMonthInr : 0;
        }
        const paidTillMonth = FEE_MONTH_KEYS[Math.max(0, paidMonthsCount - 1)];
        const feeAccount: FeeLedgerAccount = {
          id: `fee-demo-${spec.slug}-${idxStr}`,
          schoolId: spec.schoolId,
          studentId,
          admissionType: i % 4 === 0 ? 'NEW' : 'OLD',
          admissionNo: admNo,
          studentName,
          fatherName: guardianName,
          className: classSection,
          rawClass: classSection,
          contactNo: guardianPhone,
          address: locality,
          remarks: primaryRoute && i % 5 !== 0 ? `Tuition + Bus ${primaryRoute.routeCode}` : 'Regular Tuition Plan',
          lastYearBalanceInr: 0,
          yearlyDemandInr,
          perMonthInr: spec.perMonthInr,
          monthlyPaidInr,
          paidAmountInr,
          settleAmountInr: 0,
          balanceFeesInr,
          fineInr: 0,
          scheduleCadence: i % 3 === 0 ? 'Quarterly' : 'Monthly',
          expectedScheduleNote: 'Session 2026-27 Fee Plan',
          lastPaidDate: today,
          paidTillMonth,
        };
        db.feeAccounts.push(feeAccount);
        existingFeeStudentIds.add(feeKey);
        changed = true;
      }

      // Today's School In/Out Attendance
      const attKey = `${studentId}::${today}`;
      if (!existingAttKeys.has(attKey)) {
        const isAbsent = i % 14 === 0;
        const isLeave = !isAbsent && i % 19 === 0;
        const inMin = 48 + (i % 12);
        const schoolInTime = isAbsent || isLeave ? undefined : `07:${String(inMin).padStart(2, '0')}`;
        const schoolOutTime = isAbsent || isLeave
          ? undefined
          : spec.schoolId === WISDOM_SCHOOL_IDS.academy
            ? `17:${String(15 + (i % 10)).padStart(2, '0')}`
            : `14:${String(2 + (i % 10)).padStart(2, '0')}`;

        const attRecord: AttendanceRecord = {
          id: `att-demo-${spec.slug}-${idxStr}-${today}`,
          schoolId: spec.schoolId,
          studentId,
          date: today,
          status: isAbsent ? 'Absent' : isLeave ? 'Leave' : 'Present',
          markingMode: WISDOM_ALL_SCHOOL_IDS.includes(spec.schoolId) ? 'rfid' : 'manual',
          schoolInTime,
          schoolOutTime,
          markedBy: spec.gateReaderLabel,
          verifiedAt: `${today}T08:00:00.000Z`,
          note: isAbsent
            ? 'Absent today · Parent SMS alert queued'
            : isLeave
              ? 'Approved leave · Parent informed'
              : `IN ${schoolInTime} · OUT ${schoolOutTime}`,
        };
        db.attendance.push(attRecord);
        existingAttKeys.add(attKey);
        changed = true;
      }

      // Bus Allocation & Morning/Evening Boarding for ~60% of students when a bus route exists
      if (primaryRoute && i % 5 !== 0 && i % 5 !== 4) {
        const stop = primaryRoute.stops[(i - 1) % primaryRoute.stops.length];
        if (stop && !existingAllocStudentIds.has(studentId)) {
          const alloc: StudentTransportAllocation = {
            studentId,
            schoolId: spec.schoolId,
            mode: 'Bus',
            routeId: primaryRoute.id,
            stopId: stop.id,
            stopName: stop.name,
            areaLocality: locality,
            pickupTime: stop.morningPickupTime,
            dropTime: stop.eveningDropTime,
            assignedBy: 'Transport Desk',
            assignedAt: nowIso,
          };
          db.studentTransportAllocations.push(alloc);
          existingAllocStudentIds.add(studentId);
          changed = true;
        }

        const morningId = `ta-demo-${spec.slug}-${idxStr}-m-${today}`;
        if (stop && !existingBusAttIds.has(morningId) && i <= 25) {
          const recM: TransportDailyAttendanceRecord = {
            id: morningId,
            schoolId: spec.schoolId,
            date: today,
            shift: 'Morning',
            routeId: primaryRoute.id,
            studentId,
            status: i % 14 === 0 ? 'Absent' : 'Boarded',
            boardingStopName: stop.name,
            markedAt: `${today}T07:20:00.000Z`,
            markedBy: `${primaryRoute.attendantName} (Attendant)`,
          };
          db.transportAttendance.push(recM);
          existingBusAttIds.add(morningId);
          changed = true;
        }

        const eveningId = `ta-demo-${spec.slug}-${idxStr}-e-${today}`;
        if (stop && !existingBusAttIds.has(eveningId) && i <= 25) {
          const recE: TransportDailyAttendanceRecord = {
            id: eveningId,
            schoolId: spec.schoolId,
            date: today,
            shift: 'Evening',
            routeId: primaryRoute.id,
            studentId,
            status: i % 14 === 0 ? 'Absent' : 'Boarded',
            boardingStopName: `${school.name.split('·')[0].trim()} Gate`,
            markedAt: `${today}T14:10:00.000Z`,
            markedBy: `${primaryRoute.attendantName} (Attendant)`,
          };
          db.transportAttendance.push(recE);
          existingBusAttIds.add(eveningId);
          changed = true;
        }
      }
    }

    // Keep school.studentCount in sync with actual seeded student count
    const actualCount = db.students.filter((s) => s.schoolId === spec.schoolId).length;
    if (school.studentCount < actualCount) {
      school.studentCount = actualCount;
      changed = true;
    }
  }

  // 3. Ensure every demo school has verified, explicitly hashed working credentials
  const credentialSpecs = getDemoCredentialSpecs();
  for (const cred of credentialSpecs) {
    const existing = db.users.find(
      (u) =>
        u.id === cred.id ||
        (u.email && u.email.toLowerCase() === cred.email.toLowerCase()),
    );

    if (existing) {
      if (existing.username !== cred.username) {
        existing.username = cred.username;
        changed = true;
      }
      if (!existing.passwordHash || !verifyPassword(cred.passwordPlain, existing.passwordHash)) {
        existing.passwordHash = hashPassword(cred.passwordPlain);
        changed = true;
      }
      if (existing.mustChangePassword) {
        existing.mustChangePassword = false;
        changed = true;
      }
      if (existing.accountStatus !== 'Active') {
        existing.accountStatus = 'Active';
        changed = true;
      }
      if (!existing.employeeId) {
        existing.employeeId = cred.employeeId;
        changed = true;
      }
      if (!existing.mobile) {
        existing.mobile = cred.phone;
        changed = true;
      }
      if (!existing.department) {
        existing.department = cred.department;
        changed = true;
      }
      if (cred.linkedStudentIds && (!existing.linkedStudentIds || existing.linkedStudentIds.length === 0)) {
        existing.linkedStudentIds = [...cred.linkedStudentIds];
        changed = true;
      }
      if (cred.classTeacherOf && !existing.classTeacherOf) {
        existing.classTeacherOf = cred.classTeacherOf;
        changed = true;
      }
    } else {
      const newUser: UserAccount = {
        id: cred.id,
        schoolId: cred.schoolId,
        authorizedSchoolIds: cred.authorizedSchoolIds,
        name: cred.name,
        email: cred.email,
        username: cred.username,
        employeeId: cred.employeeId,
        mobile: cred.phone,
        department: cred.department,
        role: cred.role,
        designation: cred.designation,
        passwordHash: hashPassword(cred.passwordPlain),
        mustChangePassword: false,
        accountStatus: 'Active',
        joiningDate: '2026-04-01',
        createdBy: 'System Demo Provisioner',
        createdAt: nowIso,
        linkedStudentIds: cred.linkedStudentIds ? [...cred.linkedStudentIds] : undefined,
        classTeacherOf: cred.classTeacherOf,
      };
      db.users.push(newUser);
      changed = true;
    }
  }

  // 4. Guarantee globally unique usernames across all schools
  if (ensureUniqueUsernames(db)) {
    changed = true;
  }

  return changed;
}
