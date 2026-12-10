import { COURSE_RULES, OPTION_RULES } from './matching.js';

/**
 * master-adapter.js
 * 予約マスター（Apps Script JSON / master-fallback.json）を、コンシェルジュ内部の
 * アイテム形式へ変換する。価格・時間・対象コース・組み合わせNGはマスターが正。
 * 症状との相性（symptomWeights 等）は matching.js のルールを合体させる。
 */

// コンシェルジュの提案候補から外すオプション（yoyaku2側で選べる汎用項目）
// - O13/O14/O23/O24: 延長10分/20分（汎用のため提案には出さimport { COURSE_RULES, OPTION_RULES } from './matching.js';

/**
 * master-adapter.js
 * 予約マスター（Apps Script JSON / master-fallback.json）を、コンシェルジュ内部の
 * アイテム形式へ変換する。価格・時間・対象コース・組み合わせNGはマスターが正。
 * 症状との相性（symptomWeights 等）は matching.js のルールを合体させる。
 */

// コンシェルジュの提案候補から外すオプション（yoyaku2側で選べる汎用項目）
// - O13/O14/O23/O24: 延長10分/20分（汎用のため提案には出さない）
// - O15/O25: ※オプション検討中（来店時相談用）
export const EXCLUDED_OPTION_IDS = new Set(['O13', 'O14', 'O15', 'O23', 'O24', 'O25']);

const CATEGORY_KEY_BY_MASTER = {
  ボディ: 'body',
  トータル: 'total',
  フェイス: 'facial',
  メンタル: 'mental',
};

function normalizeName(value) {
  return String(value || '').replace(/\s+/g, '').trim();
}

function genderKey(masterGender) {
  return masterGender === '女性' ? 'female' : 'male';
}

/**
 * @param {object} master - { courses: [...], options: [...], ngPairs: [[nameA, nameB], ...] }
 * @returns {{ courses: object[], options: object[], ngPairKeys: Set<string> }}
 */
export function buildItems(master) {
  const rawCourses = Array.isArray(master?.courses) ? master.courses : [];
  const rawOptions = Array.isArray(master?.options) ? master.options : [];

  const courses = rawCourses.map(course => {
    const rule = COURSE_RULES[course.id] || {};
    const pricingOptions = (course.variants || []).map((variant, index) => ({
      durationMinutes: Number(variant.time || 0),
      price: Number(variant.price || 0),
      firstPrice: Number(variant.firstPrice || 0),
      badge: variant.badge || '',
      note: variant.note || '',
      masterIndex: index,
    }));
    const fallbackPricing = pricingOptions[0] || { durationMinutes: 0, price: 0, firstPrice: 0, masterIndex: 0 };
    return {
      id: course.id,
      kind: 'course',
      name: course.name,
      description: course.desc || '',
      point: course.point || '',
      masterCategory: course.category || '',
      // 同時NGカテゴリ（マスターのカテゴリ名リスト。正規化して保持し、
      // 相手コースの masterCategory と双方向に照合する。yoyaku2 の isNgPair と同じ判定）
      ngCategories: Array.isArray(course.ngCategories)
        ? course.ngCategories.map(normalizeName).filter(Boolean)
        : [],
      category: rule.category || CATEGORY_KEY_BY_MASTER[course.category] || 'body',
      badges: rule.badges || [],
      gender: [genderKey(course.gender)],
      ageMin: 0,
      ageMax: typeof course.ageLimit === 'number' ? course.ageLimit : undefined,
      displayPriority: Number(rule.displayPriority || 50),
      durationMinutes: fallbackPricing.durationMinutes,
      price: fallbackPricing.price,
      pricingOptions,
      defaultPricingIndex:
        typeof rule.defaultPricingIndex === 'number' && rule.defaultPricingIndex < pricingOptions.length
          ? rule.defaultPricingIndex
          : 0,
      symptomWeights: rule.symptomWeights || {},
      segmentWeights: rule.segmentWeights || {},
      conditions: [],
      bodyParts: rule.bodyParts || [],
      techniques: rule.techniques || [],
      conciergePitch: rule.pitch || '',
      solo: Boolean(course.solo),
      active: true,
    };
  });

  // 対象コース判定用： 性別＋正規化したコース名 → コースID
  const courseIdByGenderAndName = new Map();
  courses.forEach(course => {
    courseIdByGenderAndName.set(`${course.gender[0]}|${normalizeName(course.name)}`, course.id);
  });

  const options = rawOptions
    .filter(option => !EXCLUDED_OPTION_IDS.has(option.id))
    .map(option => {
      const rule = OPTION_RULES[option.id] || {};
      const gk = genderKey(option.gender);
      let compatibleCourseIds = null; // null = 同性別の全コース対象（マスターの 'all'）
      if (Array.isArray(option.targets)) {
        compatibleCourseIds = option.targets
          .map(name => courseIdByGenderAndName.get(`${gk}|${normalizeName(name)}`))
          .filter(Boolean);
      }
      return {
        id: option.id,
        kind: 'option',
        name: option.name,
        description: option.desc || '',
        badges: rule.badges && rule.badges.length ? rule.badges : option.badge ? [option.badge] : [],
        gender: [gk],
        ageMin: 0,
        ageMax: undefined,
        displayPriority: Number(rule.displayPriority || 50),
        durationMinutes: 0,
        withinCourseMinutes: Number(rule.withinMinutes || 0),
        addedMinutes: Number(option.time || 0),
        price: Number(option.price || 0),
        firstPrice: Number(option.firstPrice || 0),
        compatibleCourseIds,
        symptomWeights: rule.symptomWeights || {},
        segmentWeights: {},
        conditions: [],
        bodyParts: [],
        techniques: [],
        conciergePitch: rule.pitch || '',
        notes: '',
        active: true,
      };
    });

  // 組み合わせNG（マスターはコース名のペア。同性別内のコースIDペアへ解決する）
  const ngPairKeys = new Set();
  (Array.isArray(master?.ngPairs) ? master.ngPairs : []).forEach(pair => {
    if (!Array.isArray(pair) || pair.length < 2) return;
    ['male', 'female'].forEach(gk => {
      const a = courseIdByGenderAndName.get(`${gk}|${normalizeName(pair[0])}`);
      const b = courseIdByGenderAndName.get(`${gk}|${normalizeName(pair[1])}`);
      if (a && b && a !== b) ngPairKeys.add([a, b].sort().join('|'));
    });
  });

  return { courses, options, ngPairKeys };
}

export function ngPairKey(courseIdA, courseIdB) {
  return [courseIdA, courseIdB].sort().join('|');
}

/**
 * 同時NGカテゴリの判定（yoyaku2 の isNgPair のカテゴリ判定と等価）。
 * 片方のコースの ngCategories に、もう片方のコースのカテゴリ（マスター名）が
 * 含まれていれば組み合わせNG。双方向に照合する。
 * @param {object} courseA - buildItems が返したコース
 * @param {object} courseB - buildItems が返したコース
 */
export function isNgCategoryPair(courseA, courseB) {
  if (!courseA || !courseB) return false;
  const categoryA = normalizeName(courseA.masterCategory);
  const categoryB = normalizeName(courseB.masterCategory);
  if (!categoryA || !categoryB) return false;
  return (courseA.ngCategories || []).includes(categoryB)
    || (courseB.ngCategories || []).includes(categoryA);
}
ない）
// - O15/O25: ※オプション検討中（来店時相談用）
export const EXCLUDED_OPTION_IDS = new Set(['O13', 'O14', 'O15', 'O23', 'O24', 'O25']);

const CATEGORY_KEY_BY_MASTER = {
  ボディ: 'body',
  トータル: 'total',
  フェイス: 'facial',
  メンタル: 'mental',
};

function normalizeName(value) {
  return String(value || '').replace(/\s+/g, '').trim();
}

function genderKey(masterGender) {
  return masterGender === '女性' ? 'female' : 'male';
}

/**
 * @param {object} master - { courses: [...], options: [...], ngPairs: [[nameA, nameB], ...] }
 * @returns {{ courses: object[], options: object[], ngPairKeys: Set<string> }}
 */
export function buildItems(master) {
  const rawCourses = Array.isArray(master?.courses) ? master.courses : [];
  const rawOptions = Array.isArray(master?.options) ? master.options : [];

  const courses = rawCourses.map(course => {
    const rule = COURSE_RULES[course.id] || {};
    const pricingOptions = (course.variants || []).map((variant, index) => ({
      durationMinutes: Number(variant.time || 0),
      price: Number(variant.price || 0),
      firstPrice: Number(variant.firstPrice || 0),
      badge: variant.badge || '',
      note: variant.note || '',
      masterIndex: index,
    }));
    const fallbackPricing = pricingOptions[0] || { durationMinutes: 0, price: 0, firstPrice: 0, masterIndex: 0 };
    return {
      id: course.id,
      kind: 'course',
      name: course.name,
      description: course.desc || '',
      point: course.point || '',
      masterCategory: course.category || '',
      category: rule.category || CATEGORY_KEY_BY_MASTER[course.category] || 'body',
      badges: rule.badges || [],
      gender: [genderKey(course.gender)],
      ageMin: 0,
      ageMax: typeof course.ageLimit === 'number' ? course.ageLimit : undefined,
      displayPriority: Number(rule.displayPriority || 50),
      durationMinutes: fallbackPricing.durationMinutes,
      price: fallbackPricing.price,
      pricingOptions,
      defaultPricingIndex:
        typeof rule.defaultPricingIndex === 'number' && rule.defaultPricingIndex < pricingOptions.length
          ? rule.defaultPricingIndex
          : 0,
      symptomWeights: rule.symptomWeights || {},
      segmentWeights: rule.segmentWeights || {},
      conditions: [],
      bodyParts: rule.bodyParts || [],
      techniques: rule.techniques || [],
      conciergePitch: rule.pitch || '',
      solo: Boolean(course.solo),
      active: true,
    };
  });

  // 対象コース判定用： 性別＋正規化したコース名 → コースID
  const courseIdByGenderAndName = new Map();
  courses.forEach(course => {
    courseIdByGenderAndName.set(`${course.gender[0]}|${normalizeName(course.name)}`, course.id);
  });

  const options = rawOptions
    .filter(option => !EXCLUDED_OPTION_IDS.has(option.id))
    .map(option => {
      const rule = OPTION_RULES[option.id] || {};
      const gk = genderKey(option.gender);
      let compatibleCourseIds = null; // null = 同性別の全コース対象（マスターの 'all'）
      if (Array.isArray(option.targets)) {
        compatibleCourseIds = option.targets
          .map(name => courseIdByGenderAndName.get(`${gk}|${normalizeName(name)}`))
          .filter(Boolean);
      }
      return {
        id: option.id,
        kind: 'option',
        name: option.name,
        description: option.desc || '',
        badges: rule.badges && rule.badges.length ? rule.badges : option.badge ? [option.badge] : [],
        gender: [gk],
        ageMin: 0,
        ageMax: undefined,
        displayPriority: Number(rule.displayPriority || 50),
        durationMinutes: 0,
        withinCourseMinutes: Number(rule.withinMinutes || 0),
        addedMinutes: Number(option.time || 0),
        price: Number(option.price || 0),
        firstPrice: Number(option.firstPrice || 0),
        compatibleCourseIds,
        symptomWeights: rule.symptomWeights || {},
        segmentWeights: {},
        conditions: [],
        bodyParts: [],
        techniques: [],
        conciergePitch: rule.pitch || '',
        notes: '',
        active: true,
      };
    });

  // 組み合わせNG（マスターはコース名のペア。同性別内のコースIDペアへ解決する）
  const ngPairKeys = new Set();
  (Array.isArray(master?.ngPairs) ? master.ngPairs : []).forEach(pair => {
    if (!Array.isArray(pair) || pair.length < 2) return;
    ['male', 'female'].forEach(gk => {
      const a = courseIdByGenderAndName.get(`${gk}|${normalizeName(pair[0])}`);
      const b = courseIdByGenderAndName.get(`${gk}|${normalizeName(pair[1])}`);
      if (a && b && a !== b) ngPairKeys.add([a, b].sort().join('|'));
    });
  });

  return { courses, options, ngPairKeys };
}

export function ngPairKey(courseIdA, courseIdB) {
  return [courseIdA, courseIdB].sort().join('|');
}
