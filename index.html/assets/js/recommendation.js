import { getAgeSegment } from './utils.js';
import {
  BADGE_SCORE,
  HEAD_OPTION_IDS,
  SYMPTOM_ROUTE_BOOSTS,
  CATEGORY_ROUTE_BOOSTS,
  OPTION_COURSE_BOOSTS,
  SET_COURSE_IDS,
} from './matching.js';

/**
 * recommendation.js
 * 旧コンシェルジュの相性判定ロジックをそのまま移植したもの。
 * 旧IDで書かれていたブースト表は matching.js 側で新マスターID（C/O）へ変換済み。
 */

function matchesGender(item, gender) {
  if (!item.gender || !item.gender.length || item.gender.includes('all')) return true;
  return item.gender.includes(gender);
}

function matchesAge(item, age) {
  if (typeof age !== 'number') return true;
  if (typeof item.ageMin === 'number' && item.ageMin > 0 && age < item.ageMin) return false;
  if (typeof item.ageMax === 'number' && age > item.ageMax) return false;
  return true;
}

function evaluateCondition(condition, context) {
  const { user, selectedSymptoms, selectedCourseIds } = context;
  const values = condition.values || [];

  switch (condition.type) {
    case 'symptomAny':
      return values.some(value => selectedSymptoms.includes(value));
    case 'symptomAll':
      return values.every(value => selectedSymptoms.includes(value));
    case 'symptomNone':
      return values.every(value => !selectedSymptoms.includes(value));
    case 'genderIn':
      return values.includes(user.gender);
    case 'ageLTE':
      return user.age <= Number(condition.value);
    case 'ageGTE':
      return user.age >= Number(condition.value);
    case 'courseIn':
      return values.some(value => selectedCourseIds.includes(value));
    default:
      return true;
  }
}

function matchesConditions(item, context) {
  if (!item.conditions || !item.conditions.length) return true;
  return item.conditions.every(condition => evaluateCondition(condition, context));
}

function getSymptomMatchStats(item, selectedSymptoms = []) {
  const symptomWeights = item.symptomWeights || {};
  return selectedSymptoms.reduce(
    (stats, symptomId) => {
      const score = Number(symptomWeights[symptomId] || 0);
      return {
        total: stats.total + score,
        strongest: Math.max(stats.strongest, score),
        exactHitCount: stats.exactHitCount + (score >= 10 ? 1 : 0),
        partialHitCount: stats.partialHitCount + (score >= 6 ? 1 : 0),
      };
    },
    { total: 0, strongest: 0, exactHitCount: 0, partialHitCount: 0 }
  );
}

function getDirectRouteBoost(item, user, selectedSymptoms = []) {
  let boost = 0;

  selectedSymptoms.forEach(symptomId => {
    boost += Number(SYMPTOM_ROUTE_BOOSTS[symptomId]?.[item.id] || 0);
    boost += Number(CATEGORY_ROUTE_BOOSTS[symptomId]?.[item.category] || 0);
  });

  // 旧 mens_boost（= C03 メンズブースト）は49歳以下対象。年齢上限でも除外されるが保険として残す
  if (selectedSymptoms.includes('vitality_recovery') && item.id === 'C03' && user.age > 49) {
    boost -= 9999;
  }

  return boost;
}

function getOptionCourseBoost(item, selectedCourseIds = []) {
  if (!item.compatibleCourseIds || !item.compatibleCourseIds.length || !selectedCourseIds.length) return 0;
  return selectedCourseIds.reduce((sum, courseId) => sum + Number(OPTION_COURSE_BOOSTS[courseId]?.[item.id] || 0), 0);
}

function hasCompatibleCourse(item, selectedCourseIds = []) {
  if (!selectedCourseIds.length) return true;
  if (!item.compatibleCourseIds || !item.compatibleCourseIds.length) return true;
  return selectedCourseIds.some(id => item.compatibleCourseIds.includes(id));
}

function isRelevantCourse(item, user, selectedSymptoms = []) {
  const stats = getSymptomMatchStats(item, selectedSymptoms);
  const directRouteBoost = getDirectRouteBoost(item, user, selectedSymptoms);

  if (!selectedSymptoms.length) return true;
  if (stats.partialHitCount >= 1) return true;
  if (stats.total >= 10) return true;
  if (directRouteBoost >= 60) return true;

  return false;
}

function isRelevantOption(item, user, selectedSymptoms = [], selectedCourseIds = []) {
  if (!hasCompatibleCourse(item, selectedCourseIds)) return false;

  const stats = getSymptomMatchStats(item, selectedSymptoms);
  const directRouteBoost = getDirectRouteBoost(item, user, selectedSymptoms);
  const courseBoost = getOptionCourseBoost(item, selectedCourseIds);
  const beautyOnly = selectedSymptoms.length > 0 && selectedSymptoms.every(symptomId => ['rough_skin', 'beauty_care'].includes(symptomId));

  if (beautyOnly && HEAD_OPTION_IDS.has(item.id) && stats.strongest < 6 && directRouteBoost < 80) {
    return false;
  }

  if (stats.strongest >= 8) return true;
  if (stats.total >= 12) return true;
  if (directRouteBoost >= 80) return true;
  if (courseBoost >= 60 && (stats.strongest >= 6 || directRouteBoost >= 40)) return true;

  return false;
}

export function canDisplayItem(item, user, selectedSymptoms = [], selectedCourseIds = []) {
  if (item.active === false) return false;
  if (!matchesGender(item, user.gender)) return false;
  if (!matchesAge(item, user.age)) return false;
  if (!matchesConditions(item, { user, selectedSymptoms, selectedCourseIds })) return false;
  if (selectedCourseIds.length && item.compatibleCourseIds && !hasCompatibleCourse(item, selectedCourseIds)) return false;
  return true;
}

export function calculateItemScore(item, user, selectedSymptoms = [], selectedCourseIds = []) {
  const segmentKey = `${user.gender}_${getAgeSegment(user.age)}`;
  const stats = getSymptomMatchStats(item, selectedSymptoms);
  const segmentScore = Number(item.segmentWeights?.[segmentKey] || 0);
  const badgeScore = (item.badges || []).reduce((sum, badge) => sum + Number(BADGE_SCORE[badge] || 0), 0);
  const priorityScore = Number(item.displayPriority || 0);
  const directRouteBoost = getDirectRouteBoost(item, user, selectedSymptoms);
  const courseBoost = getOptionCourseBoost(item, selectedCourseIds);
  const compatibleScore = selectedCourseIds.length && item.compatibleCourseIds
    ? hasCompatibleCourse(item, selectedCourseIds) ? 120 : -400
    : 0;
  const noSymptomPenalty = selectedSymptoms.length && stats.total === 0 ? -160 : 0;
  const weakMatchPenalty = selectedSymptoms.length && stats.total > 0 && stats.strongest < 6 ? -40 : 0;
  // セット系コースの複合ボーナス： 一覧ページのバッジ範囲が広いセット系は、
  // 複数症状を選んだときに「1つでまとめて整える」候補として自然に上位へ来やすくする
  let setComboBonus = 0;
  if (SET_COURSE_IDS.has(item.id) && selectedSymptoms.length >= 2) {
    const coveredCount = selectedSymptoms.filter(
      symptomId => Number(item.symptomWeights?.[symptomId] || 0) >= 8
    ).length;
    if (coveredCount >= 2) setComboBonus = (coveredCount - 1) * 45;
  }

  return stats.total * 26
    + stats.exactHitCount * 90
    + stats.partialHitCount * 24
    + segmentScore * 5
    + badgeScore
    + priorityScore
    + directRouteBoost
    + courseBoost
    + compatibleScore
    + noSymptomPenalty
    + weakMatchPenalty
    + setComboBonus;
}

export function sortByRecommendation(items, user, selectedSymptoms = [], selectedCourseIds = []) {
  return items
    .filter(item => canDisplayItem(item, user, selectedSymptoms, selectedCourseIds))
    .map(item => ({
      ...item,
      _score: calculateItemScore(item, user, selectedSymptoms, selectedCourseIds),
    }))
    .sort((a, b) => b._score - a._score);
}

export function pickRecommendedCourses(courses, user, selectedSymptoms = []) {
  return sortByRecommendation(courses, user, selectedSymptoms, []).filter(course => isRelevantCourse(course, user, selectedSymptoms));
}

export function pickRecommendedOptions(options, user, selectedSymptoms = [], selectedCourseIds = []) {
  return sortByRecommendation(options, user, selectedSymptoms, selectedCourseIds).filter(option => isRelevantOption(option, user, selectedSymptoms, selectedCourseIds));
}
