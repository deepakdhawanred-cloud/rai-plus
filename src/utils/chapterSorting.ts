// Canonical subject and textbook chapter ordering shared across all Class Learning Hub tabs.

const CANONICAL_SUBJECT_ORDER: string[] = [
  'Mathematics',
  'Maths',
  'Science',
  'EVS',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'Hindi',
  'Hindi (आरोह · वितान)',
  'Social Science',
  'History',
  'Geography',
  'Political Science',
  'Economics',
  'Accountancy',
  'Business Studies',
  'Sanskrit',
  'Computer Science',
  'Physical Education',
];

const SUBJECT_RANK_MAP = new Map<string, number>(
  CANONICAL_SUBJECT_ORDER.map((name, idx) => [name.toLowerCase(), idx]),
);

const PREFIX_RANK_MAP: Record<string, number> = {
  '': 0,
  CH: 0,
  I: 0,
  II: 10,
  H: 20, // History
  G: 30, // Geography / Grammar
  P: 40, // Polity / Poetry
  E: 50, // Economics
  M: 60, // Moments
  K: 70, // Kritika
  W: 80, // Writing
};

export function compareSubjectsCanonical(a: string, b: string): number {
  const rankA = SUBJECT_RANK_MAP.get(a.trim().toLowerCase());
  const rankB = SUBJECT_RANK_MAP.get(b.trim().toLowerCase());
  if (rankA !== undefined && rankB !== undefined) {
    if (rankA !== rankB) return rankA - rankB;
  } else if (rankA !== undefined) {
    return -1;
  } else if (rankB !== undefined) {
    return 1;
  }
  return a.localeCompare(b, undefined, { sensitivity: 'base' });
}

export interface ChapterSortKey {
  sectionRank: number;
  sectionPrefix: string;
  chapterNum: number;
}

export function parseChapterSortKey(
  chLabel?: string | number | null,
  fallbackChapterNo?: number | null,
  title?: string,
): ChapterSortKey {
  const raw = String(chLabel ?? '').trim();

  // Pattern 1: "II-1", "II-7" (Part II textbooks)
  const partMatch = raw.match(/^(II|I)[-\s]*(\d+)$/i);
  if (partMatch) {
    const prefix = partMatch[1].toUpperCase();
    return {
      sectionRank: PREFIX_RANK_MAP[prefix] ?? 10,
      sectionPrefix: prefix,
      chapterNum: Number(partMatch[2]),
    };
  }

  // Pattern 2: "H1", "G2", "P3", "E4", "M5", "K1", "W6"
  const alphaNumMatch = raw.match(/^([A-Za-z]+)[-\s]*(\d+)$/);
  if (alphaNumMatch) {
    const prefix = alphaNumMatch[1].toUpperCase();
    return {
      sectionRank: PREFIX_RANK_MAP[prefix] ?? 90,
      sectionPrefix: prefix,
      chapterNum: Number(alphaNumMatch[2]),
    };
  }

  // Pattern 3: Plain number "1", "10", "14"
  if (/^\d+$/.test(raw)) {
    return {
      sectionRank: 0,
      sectionPrefix: '',
      chapterNum: Number(raw),
    };
  }

  // Fallback to explicit numeric chapterNo
  if (typeof fallbackChapterNo === 'number' && Number.isFinite(fallbackChapterNo) && fallbackChapterNo > 0) {
    return {
      sectionRank: 0,
      sectionPrefix: '',
      chapterNum: fallbackChapterNo,
    };
  }

  // Fallback: extract leading chapter number from title like "Ch 3: ..." or "3. ..."
  if (title) {
    const titleMatch = title.match(/(?:ch(?:apter)?\.?\s*)?(\d+)/i);
    if (titleMatch) {
      return {
        sectionRank: 0,
        sectionPrefix: '',
        chapterNum: Number(titleMatch[1]),
      };
    }
  }

  return {
    sectionRank: 999,
    sectionPrefix: raw.toUpperCase(),
    chapterNum: 9999,
  };
}

export function compareChapterOrder(
  a: {
    cls?: string | number;
    subject: string;
    chLabel?: string | number | null;
    chapterNo?: number | null;
    title?: string;
  },
  b: {
    cls?: string | number;
    subject: string;
    chLabel?: string | number | null;
    chapterNo?: number | null;
    title?: string;
  },
): number {
  const clsA = Number(a.cls ?? 0);
  const clsB = Number(b.cls ?? 0);
  if (Number.isFinite(clsA) && Number.isFinite(clsB) && clsA !== clsB) {
    return clsA - clsB;
  }

  const subjCmp = compareSubjectsCanonical(a.subject, b.subject);
  if (subjCmp !== 0) return subjCmp;

  const keyA = parseChapterSortKey(a.chLabel, a.chapterNo, a.title);
  const keyB = parseChapterSortKey(b.chLabel, b.chapterNo, b.title);

  if (keyA.sectionRank !== keyB.sectionRank) return keyA.sectionRank - keyB.sectionRank;
  if (keyA.sectionPrefix !== keyB.sectionPrefix) {
    return keyA.sectionPrefix.localeCompare(keyB.sectionPrefix);
  }
  if (keyA.chapterNum !== keyB.chapterNum) return keyA.chapterNum - keyB.chapterNum;

  return (a.title || '').localeCompare(b.title || '', undefined, {
    numeric: true,
    sensitivity: 'base',
  });
}
