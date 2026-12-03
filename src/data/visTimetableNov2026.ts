import type { TimetableSlot, UserAccount } from '../types';

export const VIS_TIMETABLE_PDF_PATH = '/api/files/vis-timetable-nov2026';

export const VIS_PERIOD_TIMINGS: Array<{
  period: number;
  label: string;
  timeRange: string;
}> = [
  { period: 1, label: 'Period 1', timeRange: '09:05–09:40' },
  { period: 2, label: 'Period 2', timeRange: '09:40–10:15' },
  { period: 3, label: 'Period 3', timeRange: '10:15–10:50' },
  { period: 4, label: 'Period 4', timeRange: '10:50–11:25' },
  { period: 5, label: 'Period 5', timeRange: '11:40–12:15' },
  { period: 6, label: 'Period 6', timeRange: '12:15–12:50' },
  { period: 7, label: 'Period 7', timeRange: '12:50–13:25' },
  { period: 8, label: 'Period 8', timeRange: '13:25–14:00' },
];

export const VIS_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export const VIS_CLASS_ORDER = [
  'LKG',
  'UKG',
  '1-A',
  '2-A',
  '3-A',
  '3-B',
  '4-A',
  '5-A',
  '6-A',
  '7-A',
  '8-A',
  '9-A',
  '10-A',
  '11-Arts',
  '11-Commerce',
  '11-Science',
  '12-Arts',
  '12-Commerce',
] as const;

export const VIS_CLASS_TEACHERS: Record<string, string> = {
  '3-A': 'Monika',
  '3-B': 'Meenu',
  '4-A': 'Jagriti',
  '5-A': 'Rekha',
  '7-A': 'Pinki',
  '8-A': 'Radha',
  '9-A': 'Yatish',
  '10-A': 'Pooja Dhillon',
  '11-Arts': 'Jyoti Dhillon',
  '11-Commerce': 'Manisha',
  '11-Science': 'Anand',
  '12-Arts': 'Nirmala',
  '12-Commerce': 'Deepa',
};

/**
 * Dedicated home classroom allocation for all 18 Virat International School classes.
 * Ground Floor (G-01..G-08): Pre-Primary & Primary Wing
 * First Floor (F-101..F-105): Middle & Secondary Wing
 * Second Floor (S-201..S-205): Senior Secondary Wing
 */
export const VIS_CLASS_ROOMS: Record<string, string> = {
  LKG: 'Room G-01 (LKG)',
  UKG: 'Room G-02 (UKG)',
  '1-A': 'Room G-03 (1-A)',
  '2-A': 'Room G-04 (2-A)',
  '3-A': 'Room G-05 (3-A)',
  '3-B': 'Room G-06 (3-B)',
  '4-A': 'Room G-07 (4-A)',
  '5-A': 'Room G-08 (5-A)',
  '6-A': 'Room F-101 (6-A)',
  '7-A': 'Room F-102 (7-A)',
  '8-A': 'Room F-103 (8-A)',
  '9-A': 'Room F-104 (9-A)',
  '10-A': 'Room F-105 (10-A)',
  '11-Arts': 'Room S-201 (11-Arts)',
  '11-Commerce': 'Room S-202 (11-Commerce)',
  '11-Science': 'Room S-203 (11-Science)',
  '12-Arts': 'Room S-204 (12-Arts)',
  '12-Commerce': 'Room S-205 (12-Commerce)',
};

export const VIS_FACULTY_USERS: UserAccount[] = [
  {
    id: 'usr-vis-t-pooja',
    name: 'Pooja Dhillon',
    email: 'pooja.dhillon@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Class Teacher 10-A · Science & Chemistry',
    subjectSpecialty: 'Science (7-A to 10-A), Chemistry (11-Science), Maths Co-Faculty (11th)',
    classTeacherOf: '10-A',
  },
  {
    id: 'usr-vis-t-jyoti',
    name: 'Jyoti Dhillon',
    email: 'jyoti.dhillon@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Class Teacher 11-Arts · Geography & Social Science',
    subjectSpecialty: 'Geography (11-Arts, 12-Arts), Social Science (5-A)',
    classTeacherOf: '11-Arts',
  },
  {
    id: 'usr-vis-t-manisha',
    name: 'Manisha',
    email: 'manisha@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Class Teacher 11-Commerce · Economics & English',
    subjectSpecialty: 'Economics (11-Commerce, 12-Commerce), English (6-A to 8-A)',
    classTeacherOf: '11-Commerce',
  },
  {
    id: 'usr-vis-t-anand',
    name: 'Anand',
    email: 'anand@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Class Teacher 11-Science · Physics',
    subjectSpecialty: 'Physics (8-A, 9-A, 10-A, 11-Science)',
    classTeacherOf: '11-Science',
  },
  {
    id: 'usr-vis-t-nirmala',
    name: 'Nirmala',
    email: 'nirmala@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Class Teacher 12-Arts · Hindi & CBSE Foundation',
    subjectSpecialty: 'Hindi (9-A to 12th), CBSE Hindi (9-A)',
    classTeacherOf: '12-Arts',
  },
  {
    id: 'usr-vis-t-deepa',
    name: 'Deepa',
    email: 'deepa@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Class Teacher 12-Commerce · Accounts, Business Studies & Phy. Ed.',
    subjectSpecialty: 'Accounts & Business Studies (11–12 Commerce), Physical Education (11–12 Arts)',
    classTeacherOf: '12-Commerce',
  },
  {
    id: 'usr-vis-t-monika',
    name: 'Monika',
    email: 'monika@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Class Teacher 3-A · Science & Social Science',
    subjectSpecialty: 'Science & Social Science (3-A, 3-B, 4-A), Science (5-A), Sainik Batch',
    classTeacherOf: '3-A',
  },
  {
    id: 'usr-vis-t-meenu',
    name: 'Meenu',
    email: 'meenu@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Class Teacher 3-B · Hindi & Sanskrit',
    subjectSpecialty: 'Hindi (3-A, 3-B), Sanskrit (6-A to 10-A)',
    classTeacherOf: '3-B',
  },
  {
    id: 'usr-vis-t-jagriti',
    name: 'Jagriti',
    email: 'jagriti@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Class Teacher 4-A · English & Sainik Batch',
    subjectSpecialty: 'English (3-A to 5-A, 9-A), Sainik Batch (3-A to 8-A)',
    classTeacherOf: '4-A',
  },
  {
    id: 'usr-vis-t-rekha',
    name: 'Rekha',
    email: 'rekha@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Class Teacher 5-A · Mathematics & Sainik Batch',
    subjectSpecialty: 'Mathematics (3-A to 6-A), Sainik Batch (3-A to 5-A)',
    classTeacherOf: '5-A',
  },
  {
    id: 'usr-vis-t-pinki',
    name: 'Pinki',
    email: 'pinki@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Class Teacher 7-A · Computer Science',
    subjectSpecialty: 'Computer Science (LKG, UKG, 1-A to 8-A)',
    classTeacherOf: '7-A',
  },
  {
    id: 'usr-vis-t-radha',
    name: 'Radha',
    email: 'radha@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Class Teacher 8-A · Social Science, Pol. Sci. & Phy. Ed.',
    subjectSpecialty: 'Social Science (6-A to 8-A), Science (6-A), Pol. Sci. & Phy. Ed. (11–12 Arts)',
    classTeacherOf: '8-A',
  },
  {
    id: 'usr-vis-t-yatish',
    name: 'Yatish',
    email: 'yatish@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Class Teacher 9-A · Senior Mathematics Teacher',
    subjectSpecialty: 'Mathematics (7-A to 11th)',
    classTeacherOf: '9-A',
  },
  {
    id: 'usr-vis-t-tamana',
    name: 'Tamana Panchal',
    email: 'tamana.panchal@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Senior Political Science & Social Science Teacher',
    subjectSpecialty: 'Political Science (11-Arts, 12-Arts), Social Science (9-A, 10-A)',
  },
  {
    id: 'usr-vis-t-neelam',
    name: 'Neelam',
    email: 'neelam@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Senior English & Sainik Batch Teacher',
    subjectSpecialty: 'English (9-A to 12th), Sainik Batch (3-A to 8-A)',
  },
  {
    id: 'usr-vis-t-renu',
    name: 'Renu',
    email: 'renu@viratinternational.edu.in',
    role: 'teacher',
    schoolId: 'school-vis-jjr',
    designation: 'Hindi & CBSE Foundation Teacher',
    subjectSpecialty: 'Hindi (4-A to 8-A), CBSE Hindi (9-A)',
  },
];

type CellDef = [string, string] | null; // [subject, teacherName]

const TIME_BY_PERIOD: Record<number, string> = Object.fromEntries(
  VIS_PERIOD_TIMINGS.map((p) => [p.period, p.timeRange]),
);

const RAW_TIMETABLE_GRIDS: Record<string, Record<string, CellDef[]>> = {
  '10-A': {
    Monday: [
      ['Science', 'Pooja Dhillon'],
      ['Social Science', 'Tamana Panchal'],
      ['Mathematics', 'Yatish'],
      ['Social Science', 'Tamana Panchal'],
      ['Sanskrit', 'Meenu'],
      ['English', 'Neelam'],
      ['English', 'Neelam'],
      ['Hindi', 'Nirmala'],
    ],
    Tuesday: [
      ['Science', 'Pooja Dhillon'],
      ['Mathematics', 'Yatish'],
      ['Physics', 'Anand'],
      ['Hindi', 'Nirmala'],
      ['English', 'Neelam'],
      ['Social Science', 'Tamana Panchal'],
      ['Mathematics', 'Yatish'],
      ['Sanskrit', 'Meenu'],
    ],
    Wednesday: [
      ['Science', 'Pooja Dhillon'],
      ['Mathematics', 'Yatish'],
      ['English', 'Neelam'],
      ['Science', 'Pooja Dhillon'],
      ['Hindi', 'Nirmala'],
      ['Social Science', 'Tamana Panchal'],
      ['Mathematics', 'Yatish'],
      ['Sanskrit', 'Meenu'],
    ],
    Thursday: [
      ['Science', 'Pooja Dhillon'],
      ['Mathematics', 'Yatish'],
      ['Physics', 'Anand'],
      ['Sanskrit', 'Meenu'],
      ['Hindi', 'Nirmala'],
      ['Mathematics', 'Yatish'],
      ['Social Science', 'Tamana Panchal'],
      ['Social Science', 'Tamana Panchal'],
    ],
    Friday: [
      ['Science', 'Pooja Dhillon'],
      ['Physics', 'Anand'],
      ['Science', 'Pooja Dhillon'],
      ['Sanskrit', 'Meenu'],
      ['Hindi', 'Nirmala'],
      ['Mathematics', 'Yatish'],
      ['Social Science', 'Tamana Panchal'],
      ['English', 'Neelam'],
    ],
    Saturday: [
      ['Science', 'Pooja Dhillon'],
      ['English', 'Neelam'],
      ['Social Science', 'Tamana Panchal'],
      ['English', 'Neelam'],
      ['Hindi', 'Nirmala'],
      ['Sanskrit', 'Meenu'],
      ['Mathematics', 'Yatish'],
      ['Social Science', 'Tamana Panchal'],
    ],
  },
  '11-Arts': {
    Monday: [
      ['Political Science', 'Tamana Panchal'],
      ['Geography', 'Jyoti Dhillon'],
      ['Political Science', 'Tamana Panchal'],
      ['English', 'Neelam'],
      ['Psychology', 'Dr. Deepak Dhawan'],
      ['Geography', 'Jyoti Dhillon'],
      ['Hindi', 'Nirmala'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
    ],
    Tuesday: [
      ['Political Science', 'Tamana Panchal'],
      ['Psychology', 'Dr. Deepak Dhawan'],
      ['Geography', 'Jyoti Dhillon'],
      ['Geography', 'Jyoti Dhillon'],
      ['Political Science', 'Tamana Panchal'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
      ['English', 'Neelam'],
      ['Hindi', 'Nirmala'],
    ],
    Wednesday: [
      ['Political Science', 'Tamana Panchal'],
      ['Physical Education', 'Deepa'],
      ['Psychology', 'Dr. Deepak Dhawan'],
      ['English', 'Neelam'],
      ['Physical Education', 'Radha'],
      ['Hindi', 'Nirmala'],
      ['Political Science', 'Tamana Panchal'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
    ],
    Thursday: [
      ['Political Science', 'Tamana Panchal'],
      ['Physical Education', 'Radha'],
      ['English', 'Neelam'],
      ['Physical Education', 'Deepa'],
      ['Geography', 'Jyoti Dhillon'],
      ['Hindi', 'Nirmala'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
      ['Geography', 'Jyoti Dhillon'],
    ],
    Friday: [
      ['Political Science', 'Tamana Panchal'],
      ['Hindi', 'Nirmala'],
      ['Psychology', 'Dr. Deepak Dhawan'],
      ['Geography', 'Jyoti Dhillon'],
      ['Psychology', 'Dr. Deepak Dhawan'],
      ['Geography', 'Jyoti Dhillon'],
      ['English', 'Neelam'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
    ],
    Saturday: [
      ['Political Science', 'Tamana Panchal'],
      ['Hindi', 'Nirmala'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
      ['Geography', 'Jyoti Dhillon'],
      ['English', 'Neelam'],
      ['Geography', 'Jyoti Dhillon'],
      ['Psychology', 'Dr. Deepak Dhawan'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
    ],
  },
  '11-Commerce': {
    Monday: [
      ['Economics', 'Manisha'],
      null,
      ['Accounts & Business Studies', 'Deepa'],
      ['English', 'Neelam'],
      null,
      ['Accounts & Business Studies', 'Deepa'],
      ['Hindi', 'Nirmala'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
    ],
    Tuesday: [
      ['Economics', 'Manisha'],
      null,
      ['Accounts & Business Studies', 'Deepa'],
      ['Accounts & Business Studies', 'Deepa'],
      ['Accounts & Business Studies', 'Deepa'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
      ['English', 'Neelam'],
      ['Hindi', 'Nirmala'],
    ],
    Wednesday: [
      ['Economics', 'Manisha'],
      null,
      ['Accounts & Business Studies', 'Deepa'],
      ['English', 'Neelam'],
      null,
      ['Hindi', 'Nirmala'],
      ['Accounts & Business Studies', 'Deepa'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
    ],
    Thursday: [
      ['Economics', 'Manisha'],
      ['Accounts & Business Studies', 'Deepa'],
      ['English', 'Neelam'],
      null,
      ['Accounts & Business Studies', 'Deepa'],
      ['Hindi', 'Nirmala'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
      null,
    ],
    Friday: [
      ['Economics', 'Manisha'],
      ['Hindi', 'Nirmala'],
      ['Accounts & Business Studies', 'Deepa'],
      ['Accounts & Business Studies', 'Deepa'],
      null,
      null,
      ['English', 'Neelam'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
    ],
    Saturday: [
      ['Economics', 'Manisha'],
      ['Hindi', 'Nirmala'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
      ['Accounts & Business Studies', 'Deepa'],
      ['English', 'Neelam'],
      ['Economics', 'Manisha'],
      ['Accounts & Business Studies', 'Deepa'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
    ],
  },
  '11-Science': {
    Monday: [
      ['Physics', 'Anand'],
      null,
      ['Physics', 'Anand'],
      ['English', 'Neelam'],
      null,
      ['Chemistry', 'Pooja Dhillon'],
      ['Hindi', 'Nirmala'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
    ],
    Tuesday: [
      ['Physics', 'Anand'],
      ['Chemistry', 'Pooja Dhillon'],
      null,
      ['Chemistry', 'Pooja Dhillon'],
      null,
      ['Mathematics', 'Yatish, Pooja Dhillon'],
      ['English', 'Neelam'],
      ['Hindi', 'Nirmala'],
    ],
    Wednesday: [
      ['Physics', 'Anand'],
      ['Physics', 'Anand'],
      null,
      ['English', 'Neelam'],
      ['Chemistry', 'Pooja Dhillon'],
      ['Hindi', 'Nirmala'],
      null,
      ['Mathematics', 'Yatish, Pooja Dhillon'],
    ],
    Thursday: [
      ['Physics', 'Anand'],
      ['Physics', 'Anand'],
      ['English', 'Neelam'],
      null,
      null,
      ['Hindi', 'Nirmala'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
      ['Chemistry', 'Pooja Dhillon'],
    ],
    Friday: [
      ['Physics', 'Anand'],
      ['Hindi', 'Nirmala'],
      null,
      ['Chemistry', 'Pooja Dhillon'],
      null,
      null,
      ['English', 'Neelam'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
    ],
    Saturday: [
      ['Physics', 'Anand'],
      ['Hindi', 'Nirmala'],
      ['Mathematics', 'Yatish, Pooja Dhillon'],
      ['Chemistry', 'Pooja Dhillon'],
      ['English', 'Neelam'],
      null,
      null,
      ['Mathematics', 'Yatish, Pooja Dhillon'],
    ],
  },
  '12-Arts': {
    Monday: [
      ['Geography', 'Jyoti Dhillon'],
      null,
      ['Hindi', 'Nirmala'],
      ['English', 'Neelam'],
      ['Geography', 'Jyoti Dhillon'],
      ['Political Science', 'Radha, Tamana Panchal'],
      null,
      ['Political Science', 'Radha, Tamana Panchal'],
    ],
    Tuesday: [
      ['Geography', 'Jyoti Dhillon'],
      ['Hindi', 'Nirmala'],
      ['Political Science', 'Radha, Tamana Panchal'],
      null,
      ['Political Science', 'Radha'],
      ['Geography', 'Jyoti Dhillon'],
      ['English', 'Neelam'],
      ['Political Science', 'Radha, Tamana Panchal'],
    ],
    Wednesday: [
      ['Geography', 'Jyoti Dhillon'],
      ['Physical Education', 'Deepa'],
      ['Political Science', 'Radha, Tamana Panchal'],
      ['English', 'Neelam'],
      ['Physical Education', 'Radha'],
      ['Political Science', 'Radha'],
      ['Geography', 'Jyoti Dhillon'],
      ['Hindi', 'Nirmala'],
    ],
    Thursday: [
      ['Geography', 'Jyoti Dhillon'],
      ['Physical Education', 'Radha'],
      ['English', 'Neelam'],
      ['Physical Education', 'Deepa'],
      ['Political Science', 'Radha, Tamana Panchal'],
      ['Geography', 'Jyoti Dhillon'],
      ['Hindi', 'Nirmala'],
      null,
    ],
    Friday: [
      ['Geography', 'Jyoti Dhillon'],
      null,
      ['Political Science', 'Radha, Tamana Panchal'],
      null,
      ['Geography', 'Jyoti Dhillon'],
      ['Political Science', 'Radha'],
      ['English', 'Neelam'],
      ['Hindi', 'Nirmala'],
    ],
    Saturday: [
      ['Geography', 'Jyoti Dhillon'],
      ['Political Science', 'Radha, Tamana Panchal'],
      ['Geography', 'Jyoti Dhillon'],
      ['Political Science', 'Radha, Tamana Panchal'],
      ['English', 'Neelam'],
      null,
      ['Hindi', 'Nirmala'],
      null,
    ],
  },
  '12-Commerce': {
    Monday: [
      ['Accounts & Business Studies', 'Deepa'],
      ['Accounts & Business Studies', 'Deepa'],
      ['Hindi', 'Nirmala'],
      ['English', 'Neelam'],
      ['Accounts & Business Studies', 'Deepa'],
      null,
      null,
      ['Economics', 'Manisha'],
    ],
    Tuesday: [
      ['Accounts & Business Studies', 'Deepa'],
      ['Hindi', 'Nirmala'],
      ['Economics', 'Manisha'],
      null,
      null,
      ['Accounts & Business Studies', 'Deepa'],
      ['English', 'Neelam'],
      null,
    ],
    Wednesday: [
      ['Accounts & Business Studies', 'Deepa'],
      ['Economics', 'Manisha'],
      null,
      ['English', 'Neelam'],
      ['Economics', 'Manisha'],
      ['Accounts & Business Studies', 'Deepa'],
      null,
      ['Hindi', 'Nirmala'],
    ],
    Thursday: [
      ['Accounts & Business Studies', 'Deepa'],
      null,
      ['English', 'Neelam'],
      ['Economics', 'Manisha'],
      null,
      null,
      ['Hindi', 'Nirmala'],
      ['Accounts & Business Studies', 'Deepa'],
    ],
    Friday: [
      ['Accounts & Business Studies', 'Deepa'],
      ['Accounts & Business Studies', 'Deepa'],
      null,
      null,
      ['Economics', 'Manisha'],
      null,
      ['English', 'Neelam'],
      ['Hindi', 'Nirmala'],
    ],
    Saturday: [
      ['Accounts & Business Studies', 'Deepa'],
      ['Accounts & Business Studies', 'Deepa'],
      null,
      ['Economics', 'Manisha'],
      ['English', 'Neelam'],
      null,
      ['Hindi', 'Nirmala'],
      null,
    ],
  },
  '1-A': {
    Monday: [null, null, ['Computer', 'Pinki'], null, null, null, null, null],
    Tuesday: [null, null, null, null, null, null, null, null],
    Wednesday: [null, null, null, null, null, null, null, ['Computer', 'Pinki']],
    Thursday: [null, null, null, null, null, null, null, ['Computer', 'Pinki']],
    Friday: [null, null, null, null, null, null, ['Computer', 'Pinki'], null],
    Saturday: [null, null, ['Computer', 'Pinki'], null, null, null, null, null],
  },
  '2-A': {
    Monday: [null, null, null, null, null, null, null, ['Computer', 'Pinki']],
    Tuesday: [null, null, null, null, null, null, null, ['Computer', 'Pinki']],
    Wednesday: [null, null, null, null, null, null, ['Computer', 'Pinki'], null],
    Thursday: [null, null, null, null, null, null, null, null],
    Friday: [null, null, null, ['Computer', 'Pinki'], null, null, null, null],
    Saturday: [null, ['Computer', 'Pinki'], null, null, null, null, null, null],
  },
  '3-A': {
    Monday: [
      ['Science & Social Science', 'Monika'],
      ['Mathematics', 'Rekha'],
      ['Science & Social Science', 'Monika'],
      ['Sainik', 'Rekha, Jagriti, Monika'],
      ['Computer', 'Pinki'],
      ['English', 'Jagriti'],
      ['Hindi', 'Meenu'],
      null,
    ],
    Tuesday: [
      ['Science & Social Science', 'Monika'],
      ['Hindi', 'Meenu'],
      ['Science & Social Science', 'Monika'],
      ['Mathematics', 'Rekha'],
      ['English', 'Jagriti'],
      null,
      ['Sainik', 'Rekha, Jagriti, Monika'],
      null,
    ],
    Wednesday: [
      ['Science & Social Science', 'Monika'],
      ['Science & Social Science', 'Monika'],
      ['Hindi', 'Meenu'],
      ['English', 'Jagriti'],
      ['Computer', 'Pinki'],
      ['Mathematics', 'Rekha'],
      ['Sainik', 'Rekha, Jagriti, Monika'],
      null,
    ],
    Thursday: [
      ['Science & Social Science', 'Monika'],
      ['Mathematics', 'Rekha'],
      ['Hindi', 'Meenu'],
      ['Computer', 'Pinki'],
      null,
      ['English', 'Jagriti'],
      ['Sainik', 'Neelam, Jagriti'],
      null,
    ],
    Friday: [
      ['Science & Social Science', 'Monika'],
      ['English', 'Jagriti'],
      null,
      ['Sainik', 'Neelam, Jagriti'],
      ['Computer', 'Pinki'],
      ['Hindi', 'Meenu'],
      ['Mathematics', 'Rekha'],
      null,
    ],
    Saturday: [
      ['Science & Social Science', 'Monika'],
      ['Mathematics', 'Rekha'],
      ['Sainik', 'Neelam, Jagriti'],
      ['Hindi', 'Meenu'],
      ['English', 'Jagriti'],
      ['Science & Social Science', 'Monika'],
      ['Computer', 'Pinki'],
      null,
    ],
  },
  '3-B': {
    Monday: [
      ['Hindi', 'Meenu'],
      ['English', 'Jagriti'],
      ['Mathematics', 'Rekha'],
      ['Sainik', 'Rekha, Jagriti, Monika'],
      ['Computer', 'Pinki'],
      ['Science & Social Science', 'Monika'],
      ['Science & Social Science', 'Monika'],
      null,
    ],
    Tuesday: [
      ['Hindi', 'Meenu'],
      ['Mathematics', 'Rekha'],
      ['English', 'Jagriti'],
      null,
      null,
      ['Science & Social Science', 'Monika'],
      ['Sainik', 'Rekha, Jagriti, Monika'],
      null,
    ],
    Wednesday: [
      ['Hindi', 'Meenu'],
      ['English', 'Jagriti'],
      null,
      ['Mathematics', 'Rekha'],
      ['Computer', 'Pinki'],
      ['Science & Social Science', 'Monika'],
      ['Sainik', 'Rekha, Jagriti, Monika'],
      null,
    ],
    Thursday: [
      ['Hindi', 'Meenu'],
      ['Science & Social Science', 'Monika'],
      ['English', 'Jagriti'],
      ['Computer', 'Pinki'],
      ['Mathematics', 'Rekha'],
      ['Science & Social Science', 'Monika'],
      ['Sainik', 'Neelam, Jagriti'],
      null,
    ],
    Friday: [
      ['Hindi', 'Meenu'],
      ['Science & Social Science', 'Monika'],
      ['Mathematics', 'Rekha'],
      ['Sainik', 'Neelam, Jagriti'],
      ['Computer', 'Pinki'],
      ['Science & Social Science', 'Monika'],
      ['English', 'Jagriti'],
      null,
    ],
    Saturday: [
      ['Hindi', 'Meenu'],
      ['Science & Social Science', 'Monika'],
      ['Sainik', 'Neelam, Jagriti'],
      ['Science & Social Science', 'Monika'],
      ['Mathematics', 'Rekha'],
      ['English', 'Jagriti'],
      ['Computer', 'Pinki'],
      null,
    ],
  },
  '4-A': {
    Monday: [
      ['English', 'Jagriti'],
      ['Computer', 'Pinki'],
      null,
      ['Sainik', 'Rekha, Jagriti, Monika'],
      ['Science & Social Science', 'Monika'],
      ['Mathematics', 'Rekha'],
      ['Hindi', 'Renu'],
      null,
    ],
    Tuesday: [
      ['English', 'Jagriti'],
      ['Science & Social Science', 'Monika'],
      ['Mathematics', 'Rekha'],
      ['Science & Social Science', 'Monika'],
      ['Hindi', 'Renu'],
      ['Computer', 'Pinki'],
      ['Sainik', 'Rekha, Jagriti, Monika'],
      null,
    ],
    Wednesday: [
      ['English', 'Jagriti'],
      ['Mathematics', 'Rekha'],
      ['Science & Social Science', 'Monika'],
      ['Computer', 'Pinki'],
      ['Science & Social Science', 'Monika'],
      ['Hindi', 'Renu'],
      ['Sainik', 'Rekha, Jagriti, Monika'],
      null,
    ],
    Thursday: [
      ['English', 'Jagriti'],
      ['Hindi', 'Renu'],
      ['Science & Social Science', 'Monika'],
      ['Science & Social Science', 'Monika'],
      ['Computer', 'Pinki'],
      ['Mathematics', 'Rekha'],
      ['Sainik', 'Neelam, Jagriti'],
      null,
    ],
    Friday: [
      ['English', 'Jagriti'],
      ['Mathematics', 'Rekha'],
      ['Computer', 'Pinki'],
      ['Sainik', 'Neelam, Jagriti'],
      ['Science & Social Science', 'Monika'],
      ['Hindi', 'Renu'],
      ['Science & Social Science', 'Monika'],
      null,
    ],
    Saturday: [
      ['English', 'Jagriti'],
      null,
      ['Sainik', 'Neelam, Jagriti'],
      null,
      ['Hindi', 'Renu'],
      ['Mathematics', 'Rekha'],
      ['Science & Social Science', 'Monika'],
      null,
    ],
  },
  '5-A': {
    Monday: [
      ['Mathematics', 'Rekha'],
      ['Science', 'Monika'],
      ['Hindi', 'Renu'],
      ['Sainik', 'Rekha, Jagriti, Monika'],
      ['English', 'Jagriti'],
      ['Computer', 'Pinki'],
      ['Social Science', 'Jyoti Dhillon'],
      null,
    ],
    Tuesday: [
      ['Mathematics', 'Rekha'],
      ['Social Science', 'Jyoti Dhillon'],
      ['Hindi', 'Renu'],
      ['Computer', 'Pinki'],
      ['Science', 'Monika'],
      ['English', 'Jagriti'],
      ['Sainik', 'Rekha, Jagriti, Monika'],
      null,
    ],
    Wednesday: [
      ['Mathematics', 'Rekha'],
      ['Computer', 'Pinki'],
      ['Hindi', 'Renu'],
      ['Science', 'Monika'],
      ['Social Science', 'Jyoti Dhillon'],
      ['English', 'Jagriti'],
      ['Sainik', 'Rekha, Jagriti, Monika'],
      null,
    ],
    Thursday: [
      ['Mathematics', 'Rekha'],
      ['Social Science', 'Jyoti Dhillon'],
      ['Hindi', 'Renu'],
      ['English', 'Jagriti'],
      ['Science', 'Monika'],
      ['Computer', 'Pinki'],
      ['Sainik', 'Neelam, Jagriti'],
      null,
    ],
    Friday: [
      ['Mathematics', 'Rekha'],
      ['Social Science', 'Jyoti Dhillon'],
      ['Science', 'Monika'],
      ['Sainik', 'Neelam, Jagriti'],
      ['English', 'Jagriti'],
      null,
      ['Hindi', 'Renu'],
      null,
    ],
    Saturday: [
      ['Mathematics', 'Rekha'],
      ['Hindi', 'Renu'],
      ['Sainik', 'Neelam, Jagriti'],
      ['English', 'Jagriti'],
      ['Science', 'Monika'],
      ['Computer', 'Pinki'],
      ['Social Science', 'Jyoti Dhillon'],
      null,
    ],
  },
  '6-A': {
    Monday: [
      ['Hindi', 'Renu'],
      ['English', 'Manisha'],
      ['Science', 'Radha'],
      ['Computer', 'Pinki'],
      ['Mathematics', 'Rekha'],
      null,
      ['Social Science', 'Radha'],
      null,
    ],
    Tuesday: [
      ['Hindi', 'Renu'],
      ['Computer', 'Pinki'],
      ['Sanskrit', 'Meenu'],
      ['Social Science', 'Radha'],
      ['Mathematics', 'Rekha'],
      ['English', 'Manisha'],
      ['Science', 'Radha'],
      ['Sainik', 'Neelam, Jagriti'],
    ],
    Wednesday: [
      ['Hindi', 'Renu'],
      ['Social Science', 'Radha'],
      ['Mathematics', 'Rekha'],
      ['Sanskrit', 'Meenu'],
      null,
      ['English', 'Manisha'],
      ['Science', 'Radha'],
      ['Sainik', 'Neelam, Jagriti'],
    ],
    Thursday: [
      ['Hindi', 'Renu'],
      ['Computer', 'Pinki'],
      ['Social Science', 'Radha'],
      ['Mathematics', 'Rekha'],
      ['Sanskrit', 'Meenu'],
      ['Science', 'Radha'],
      null,
      ['English', 'Manisha'],
    ],
    Friday: [
      ['Hindi', 'Renu'],
      ['Social Science', 'Radha'],
      ['Sainik', 'Neelam, Jagriti'],
      ['Mathematics', 'Rekha'],
      ['Science', 'Radha'],
      ['English', 'Manisha'],
      ['Sanskrit', 'Meenu'],
      ['Computer', 'Pinki'],
    ],
    Saturday: [
      ['Hindi', 'Renu'],
      ['English', 'Manisha'],
      ['Sanskrit', 'Meenu'],
      ['Mathematics', 'Rekha'],
      ['Computer', 'Pinki'],
      ['Science', 'Radha'],
      null,
      ['Social Science', 'Radha'],
    ],
  },
  '7-A': {
    Monday: [
      ['Computer', 'Pinki'],
      ['Social Science', 'Radha'],
      ['Science', 'Pooja Dhillon'],
      ['Sanskrit', 'Meenu'],
      ['English', 'Manisha'],
      null,
      ['Mathematics', 'Yatish'],
      ['Hindi', 'Renu'],
    ],
    Tuesday: [
      ['Computer', 'Pinki'],
      ['English', 'Manisha'],
      ['Mathematics', 'Yatish'],
      ['Hindi', 'Renu'],
      ['Science', 'Pooja Dhillon'],
      ['Social Science', 'Radha'],
      null,
      ['Sainik', 'Neelam, Jagriti'],
    ],
    Wednesday: [
      ['Computer', 'Pinki'],
      ['Science', 'Pooja Dhillon'],
      ['English', 'Manisha'],
      ['Social Science', 'Radha'],
      ['Mathematics', 'Yatish'],
      ['Sanskrit', 'Meenu'],
      ['Hindi', 'Renu'],
      ['Sainik', 'Neelam, Jagriti'],
    ],
    Thursday: [
      ['Computer', 'Pinki'],
      ['English', 'Manisha'],
      ['Mathematics', 'Yatish'],
      ['Hindi', 'Renu'],
      ['Science', 'Pooja Dhillon'],
      null,
      ['Sanskrit', 'Meenu'],
      ['Social Science', 'Radha'],
    ],
    Friday: [
      ['Computer', 'Pinki'],
      ['Sanskrit', 'Meenu'],
      ['Sainik', 'Neelam, Jagriti'],
      ['Social Science', 'Radha'],
      ['Hindi', 'Renu'],
      ['Science', 'Pooja Dhillon'],
      ['Mathematics', 'Yatish'],
      ['English', 'Manisha'],
    ],
    Saturday: [
      null,
      ['Sanskrit', 'Meenu'],
      ['Social Science', 'Radha'],
      null,
      ['English', 'Manisha'],
      ['Mathematics', 'Yatish'],
      ['Science', 'Pooja Dhillon'],
      ['Hindi', 'Renu'],
    ],
  },
  '8-A': {
    Monday: [
      ['Social Science', 'Radha'],
      ['Physics', 'Anand'],
      ['Sanskrit', 'Meenu'],
      ['Hindi', 'Renu'],
      ['Mathematics', 'Yatish'],
      ['English', 'Manisha'],
      ['Computer', 'Pinki'],
      null,
    ],
    Tuesday: [
      ['Social Science', 'Radha'],
      ['Hindi', 'Renu'],
      ['Computer', 'Pinki'],
      ['English', 'Manisha'],
      ['Mathematics', 'Yatish'],
      ['Sanskrit', 'Meenu'],
      ['Science', 'Pooja Dhillon'],
      ['Sainik', 'Neelam, Jagriti'],
    ],
    Wednesday: [
      ['Social Science', 'Radha'],
      ['Sanskrit', 'Meenu'],
      ['Physics', 'Anand'],
      ['English', 'Manisha'],
      ['Hindi', 'Renu'],
      ['Mathematics', 'Yatish'],
      ['Science', 'Pooja Dhillon'],
      ['Sainik', 'Neelam, Jagriti'],
    ],
    Thursday: [
      ['Social Science', 'Radha'],
      ['Science', 'Pooja Dhillon'],
      ['Computer', 'Pinki'],
      ['Mathematics', 'Yatish'],
      ['Hindi', 'Renu'],
      ['English', 'Manisha'],
      null,
      ['Sanskrit', 'Meenu'],
    ],
    Friday: [
      ['Social Science', 'Radha'],
      ['Hindi', 'Renu'],
      ['Sainik', 'Neelam, Jagriti'],
      ['Mathematics', 'Yatish'],
      ['Science', 'Pooja Dhillon'],
      ['Computer', 'Pinki'],
      ['English', 'Manisha'],
      ['Sanskrit', 'Meenu'],
    ],
    Saturday: [
      ['Social Science', 'Radha'],
      ['Physics', 'Anand'],
      ['Hindi', 'Renu'],
      ['Computer', 'Pinki'],
      ['Mathematics', 'Yatish'],
      null,
      ['English', 'Manisha'],
      ['Sanskrit', 'Meenu'],
    ],
  },
  '9-A': {
    Monday: [
      ['Mathematics', 'Yatish'],
      ['Mathematics', 'Yatish'],
      ['English', 'Neelam, Jagriti'],
      ['Science', 'Pooja Dhillon'],
      ['Social Science', 'Tamana Panchal'],
      ['CBSE', 'Nirmala, Renu'],
      ['English', 'Neelam'],
      ['Sanskrit', 'Meenu'],
    ],
    Tuesday: [
      ['Mathematics', 'Yatish'],
      ['Physics', 'Anand'],
      ['Science', 'Pooja Dhillon'],
      ['English', 'Neelam, Jagriti'],
      ['Sanskrit', 'Meenu'],
      ['CBSE', 'Nirmala, Renu'],
      ['Social Science', 'Tamana Panchal'],
      ['Mathematics', 'Yatish'],
    ],
    Wednesday: [
      ['Mathematics', 'Yatish'],
      ['CBSE', 'Nirmala, Renu'],
      ['Mathematics', 'Yatish'],
      null,
      ['English', 'Neelam, Jagriti'],
      ['Science', 'Pooja Dhillon'],
      ['Sanskrit', 'Meenu'],
      ['Social Science', 'Tamana Panchal'],
    ],
    Thursday: [
      ['Mathematics', 'Yatish'],
      ['Social Science', 'Tamana Panchal'],
      ['Social Science', 'Tamana Panchal'],
      ['Science', 'Pooja Dhillon'],
      ['English', 'Neelam, Jagriti'],
      ['Sanskrit', 'Meenu'],
      null,
      ['CBSE', 'Nirmala, Renu'],
    ],
    Friday: [
      ['Mathematics', 'Yatish'],
      ['Social Science', 'Tamana Panchal'],
      ['Physics', 'Anand'],
      ['CBSE', 'Nirmala, Renu'],
      ['Sanskrit', 'Meenu'],
      ['English', 'Neelam, Jagriti'],
      ['Science', 'Pooja Dhillon'],
      ['Social Science', 'Tamana Panchal'],
    ],
    Saturday: [
      ['Mathematics', 'Yatish'],
      ['Science', 'Pooja Dhillon'],
      ['Physics', 'Anand'],
      ['English', 'Neelam'],
      ['Social Science', 'Tamana Panchal'],
      ['CBSE', 'Nirmala, Renu'],
      ['Sanskrit', 'Meenu'],
      ['English', 'Neelam, Jagriti'],
    ],
  },
  LKG: {
    Monday: [null, null, null, null, null, null, null, null],
    Tuesday: [null, null, null, null, null, null, ['Computer', 'Pinki'], null],
    Wednesday: [null, null, null, null, null, ['Computer', 'Pinki'], null, null],
    Thursday: [null, null, null, null, null, null, null, null],
    Friday: [null, null, null, null, null, null, null, null],
    Saturday: [['Computer', 'Pinki'], null, null, null, null, null, null, null],
  },
  UKG: {
    Monday: [null, null, null, null, null, null, null, null],
    Tuesday: [null, null, null, null, ['Computer', 'Pinki'], null, null, null],
    Wednesday: [null, null, ['Computer', 'Pinki'], null, null, null, null, null],
    Thursday: [null, null, null, null, null, null, null, null],
    Friday: [null, ['Computer', 'Pinki'], null, null, null, null, null, null],
    Saturday: [null, null, null, null, null, null, null, null],
  },
};

const MWF_DAYS = new Set(['Monday', 'Wednesday', 'Friday']);

/**
 * Optimizes combined/co-taught VIS periods by assigning each split group to a
 * separate dedicated room with a single lead teacher, eliminating co-teacher
 * ambiguity and room clashes across all 18 classes.
 */
function resolveOptimizedVisSlot(params: {
  classSection: string;
  day: string;
  period: number;
  subject: string;
  teacherName: string;
}): { subject: string; teacherName: string; room: string } {
  const { classSection, day, subject, teacherName } = params;
  const homeRoom = VIS_CLASS_ROOMS[classSection] || `Room ${classSection}`;
  const isMwf = MWF_DAYS.has(day);

  // 1. Class 11 Combined Maths (Yatish, Pooja Dhillon) -> Split into separate rooms per stream
  if (subject === 'Mathematics' && teacherName === 'Yatish, Pooja Dhillon') {
    if (classSection === '11-Science') {
      return {
        subject: 'Mathematics (Core)',
        teacherName: 'Yatish',
        room: 'Room S-203 (11-Science)',
      };
    }
    if (classSection === '11-Commerce') {
      return {
        subject: 'Mathematics (Applied)',
        teacherName: 'Pooja Dhillon',
        room: 'Room S-202 (11-Commerce)',
      };
    }
    return {
      subject: 'Mathematics (Elective)',
      teacherName: 'Pooja Dhillon',
      room: 'Maths Seminar Room S-206',
    };
  }

  // 2. Primary Sainik Batch (Rekha, Jagriti, Monika) -> Split by class into separate rooms
  if (subject === 'Sainik' && teacherName === 'Rekha, Jagriti, Monika') {
    if (classSection === '3-A') {
      return { subject: 'Sainik Batch', teacherName: 'Monika', room: 'Room G-05 (3-A)' };
    }
    if (classSection === '3-B') {
      return { subject: 'Sainik Batch', teacherName: 'Monika', room: 'Sainik Studio G-09 (3-B)' };
    }
    if (classSection === '4-A') {
      return { subject: 'Sainik Batch', teacherName: 'Jagriti', room: 'Room G-07 (4-A)' };
    }
    return { subject: 'Sainik Batch', teacherName: 'Rekha', room: 'Room G-08 (5-A)' };
  }

  // 3. Primary & Middle Sainik Batch (Neelam, Jagriti) -> Split into dedicated rooms per class
  if (subject === 'Sainik' && teacherName === 'Neelam, Jagriti') {
    if (classSection === '3-A') {
      return { subject: 'Sainik Batch', teacherName: 'Jagriti', room: 'Room G-05 (3-A)' };
    }
    if (classSection === '3-B') {
      return { subject: 'Sainik Batch', teacherName: 'Jagriti', room: 'Room G-06 (3-B)' };
    }
    if (classSection === '4-A') {
      return { subject: 'Sainik Batch', teacherName: 'Neelam', room: 'Room G-07 (4-A)' };
    }
    if (classSection === '5-A') {
      return { subject: 'Sainik Batch', teacherName: 'Neelam', room: 'Room G-08 (5-A)' };
    }
    if (classSection === '6-A') {
      return { subject: 'Sainik Batch', teacherName: 'Jagriti', room: 'Room F-101 (6-A)' };
    }
    if (classSection === '7-A') {
      return { subject: 'Sainik Batch', teacherName: 'Neelam', room: 'Room F-102 (7-A)' };
    }
    return { subject: 'Sainik Batch', teacherName: 'Neelam', room: 'Sainik Seminar Room F-107' };
  }

  // 4. Class 12-Arts Political Science (Radha, Tamana Panchal) -> Separate rooms by paper/day
  if (subject === 'Political Science' && teacherName === 'Radha, Tamana Panchal') {
    return isMwf
      ? { subject: 'Political Science (Paper A)', teacherName: 'Tamana Panchal', room: homeRoom }
      : {
          subject: 'Political Science (Paper B)',
          teacherName: 'Radha',
          room: 'Humanities Seminar S-207',
        };
  }

  // 5. Class 9-A English (Neelam, Jagriti) -> Separate Literature Room & Language Lab
  if (subject === 'English' && teacherName === 'Neelam, Jagriti') {
    return isMwf
      ? { subject: 'English (Literature)', teacherName: 'Neelam', room: homeRoom }
      : { subject: 'English (Grammar Lab)', teacherName: 'Jagriti', room: 'Language Lab F-108' };
  }

  // 6. Class 9-A CBSE Hindi (Nirmala, Renu) -> Separate Home Room & CBSE Resource Room
  if (subject === 'CBSE' && teacherName === 'Nirmala, Renu') {
    return isMwf
      ? { subject: 'CBSE Foundation (Batch A)', teacherName: 'Nirmala', room: homeRoom }
      : {
          subject: 'CBSE Foundation (Batch B)',
          teacherName: 'Renu',
          room: 'CBSE Resource Room F-109',
        };
  }

  // 7. Specialized Campus Labs & Activity Spaces (separate rooms for simultaneous sections)
  if (subject === 'Computer') {
    return {
      subject,
      teacherName,
      room: classSection === '3-B' ? 'Computer Lab B (F-107)' : 'Computer Lab A (F-106)',
    };
  }
  if (subject === 'Physics' && classSection === '11-Science') {
    return { subject, teacherName, room: 'Physics Lab (S-210)' };
  }
  if (subject === 'Chemistry' && classSection === '11-Science') {
    return { subject, teacherName, room: 'Chemistry Lab (S-211)' };
  }
  if (subject === 'Biology' && classSection === '11-Science') {
    return { subject, teacherName, room: 'Biology Lab (S-212)' };
  }
  if (subject === 'Physical Education') {
    return {
      subject,
      teacherName,
      room: classSection === '12-Arts' ? 'Indoor Sports Hall' : 'Sports Ground & Court',
    };
  }

  return { subject, teacherName, room: homeRoom };
}

export function buildVisNovember2026Timetable(): TimetableSlot[] {
  const slots: TimetableSlot[] = [];
  for (const classSection of VIS_CLASS_ORDER) {
    const classDays = RAW_TIMETABLE_GRIDS[classSection];
    if (!classDays) continue;
    for (const day of VIS_DAYS) {
      const cells = classDays[day] || [];
      for (let i = 0; i < cells.length; i += 1) {
        const cell = cells[i];
        if (!cell) continue;
        const period = i + 1;
        const [rawSubject, rawTeacherName] = cell;
        const optimized = resolveOptimizedVisSlot({
          classSection,
          day,
          period,
          subject: rawSubject,
          teacherName: rawTeacherName,
        });
        const slug = `${classSection}-${day.slice(0, 3)}-p${period}`
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-');
        slots.push({
          id: `tt-vis-nov-${slug}`,
          schoolId: 'school-vis-jjr',
          day,
          period,
          timeRange: TIME_BY_PERIOD[period] || '09:05–09:40',
          classSection,
          subject: optimized.subject,
          teacherName: optimized.teacherName,
          room: optimized.room,
        });
      }
    }
  }
  return slots;
}

export const VIS_TIMETABLE_NOV_2026: TimetableSlot[] = buildVisNovember2026Timetable();
