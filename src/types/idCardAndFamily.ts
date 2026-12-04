export type IdCardStatus =
  | 'Not Generated'
  | 'Draft'
  | 'Pending Verification'
  | 'Approved'
  | 'Ready for Printing'
  | 'Printed'
  | 'Issued'
  | 'Replacement Requested'
  | 'Reissued'
  | 'Expired'
  | 'Deactivated';

export const ID_CARD_STATUSES: IdCardStatus[] = [
  'Not Generated',
  'Draft',
  'Pending Verification',
  'Approved',
  'Ready for Printing',
  'Printed',
  'Issued',
  'Replacement Requested',
  'Reissued',
  'Expired',
  'Deactivated',
];

export type IdCardCategory = 'Student' | 'Teaching Staff' | 'Non-Teaching Staff' | 'Management';

export interface IdCardTemplateConfig {
  id: string;
  schoolId: string;
  category: IdCardCategory;
  templateName: string;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  fontFamily: string;
  showDob: boolean;
  showBloodGroup: boolean;
  showGuardianName: boolean;
  showEmergencyContact: boolean;
  showBackSide: boolean;
  authorizedSignatoryLabel: string;
  validityLabel: string;
  updatedBy: string;
  updatedAt: string;
}

export interface IdCardRecord {
  id: string;
  schoolId: string;
  holderType: 'student' | 'staff';
  holderId: string; // references db.students.id or db.staffProfiles.id (Single Source of Truth!)
  cardNumber: string;
  category: IdCardCategory;
  academicSession: string;
  status: IdCardStatus;
  /** Secure opaque verification token — never exposes DB IDs or confidential fields */
  verificationToken: string;
  tokenActive: boolean;
  bloodGroup?: string;
  dob?: string;
  photoDataUrl?: string;
  validUntil: string;
  approvedBy?: string;
  approvedAt?: string;
  printedAt?: string;
  issuedAt?: string;
  recipientAcknowledgedBy?: string;
  replacementReason?: string;
  needsRegeneration?: boolean;
  version: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type AvailabilityCellOverrideStatus = 'Unavailable' | 'Reserved' | 'Not Working';

export interface TeacherAvailabilityOverride {
  id: string;
  schoolId: string;
  teacherName: string;
  day: string; // Mon..Sat
  period: number;
  status: AvailabilityCellOverrideStatus;
  reason?: string;
  updatedBy: string;
  updatedAt: string;
}

export interface TeacherAvailabilityConfig {
  schoolId: string;
  teacherName: string;
  workingDays: string[];
  maxDailyPeriods: number;
  maxWeeklyPeriods: number;
  preferredPeriods: number[];
  updatedBy: string;
  updatedAt: string;
}
