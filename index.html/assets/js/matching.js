/**
 * matching.js — コンシェルジュの相性ルール（新マスターID: C01–C34 / O01–O25）
 *
 * 旧コンシェルジュ（concierge-sp7）の courses.json / options.json / recommendation.js に
 * 入っていた症状ウェイト・セグメントウェイト・各種ブースト表を、対応表に基づいて
 * 新マスターIDへ変換したもの。コース/オプションの価格・時間・対象コースなどの「正」は
 * 予約マスター（Apps Script JSON）側にあり、ここには相性ルールだけを置く。
 * 未掲載だった C17 / C18 / C32 / C33 と、マスター新規オプション O01 / O11 / O12 の
 * ルールは作り直し時に新設した。
 * さらに Jimdo 一覧ページの症状バッジ（バッジ対応表_一覧ページ.md）を正として、
 * バッジに載っている症状には最低ウェイト 8 を保証する補強を加えている。
 */

export const BADGE_SCORE = {
  "NEW": 18,
  "人気No.1": 14,
  "リピNo.1": 12,
  "おすすめ": 10,
  "限定": 8
};

export const HEAD_OPTION_IDS = new Set([
  "O04",
  "O05",
  "O18",
  "O19"
]);

export const COURSE_RULES = {
  "C01": {
    "symptomWeights": {
      "stiff_shoulders": 14,
      "lower_back": 12,
      "back_tension": 13,
      "cold_poor_circulation": 10,
      "leg_swelling": 10,
      "stress_relief": 12,
      "refresh": 8,
      "better_sleep": 10,
      "full_body_fatigue": 13,
      "eye_strain": 4,
      "rough_skin": 8,
      "beauty_care": 8
    },
    "segmentWeights": {
      "male_20s": 4,
      "male_30s": 9,
      "male_40s": 6,
      "male_50s": 3,
      "male_60plus": 2
    },
    "displayPriority": 80,
    "badges": [
      "人気No.1"
    ],
    "pitch": "全身のコリ・疲れ・ストレスを、整体＋オイルでバランスよく整えたい方の本命候補です。",
    "category": "body",
    "bodyParts": [
      "全身"
    ],
    "techniques": [
      "整体",
      "オイル"
    ],
    "defaultPricingIndex": 2
  },
  "C02": {
    "symptomWeights": {
      "stiff_shoulders": 12,
      "lower_back": 10,
      "back_tension": 12,
      "cold_poor_circulation": 10,
      "leg_swelling": 10,
      "stress_relief": 12,
      "refresh": 8,
      "better_sleep": 14,
      "full_body_fatigue": 14,
      "eye_strain": 14,
      "vitality_recovery": 16,
      "rough_skin": 8,
      "beauty_care": 8
    },
    "segmentWeights": {
      "male_20s": 3,
      "male_30s": 6,
      "male_40s": 9,
      "male_50s": 10,
      "male_60plus": 8
    },
    "displayPriority": 88,
    "badges": [
      "NEW",
      "おすすめ"
    ],
    "pitch": "深い疲れ、頭の重さ、活力低下までまとめて立て直したい方に向く上位候補です。",
    "category": "recovery",
    "bodyParts": [
      "ヘッド",
      "全身",
      "そけい"
    ],
    "techniques": [
      "整体",
      "オイル",
      "超音波"
    ],
    "defaultPricingIndex": 2
  },
  "C03": {
    "symptomWeights": {
      "cold_poor_circulation": 11,
      "leg_swelling": 10,
      "stress_relief": 12,
      "refresh": 7,
      "better_sleep": 12,
      "eye_strain": 10,
      "vitality_recovery": 18
    },
    "segmentWeights": {
      "male_20s": 8,
      "male_30s": 8,
      "male_40s": 5
    },
    "displayPriority": 90,
    "badges": [
      "NEW",
      "限定"
    ],
    "pitch": "49歳以下限定。活力・巡り・下半身ケアを重視したい方に特に相性が高いコースです。",
    "category": "recovery",
    "bodyParts": [
      "ヘッド",
      "下半身",
      "そけい"
    ],
    "techniques": [
      "整体",
      "オイル"
    ],
    "defaultPricingIndex": 1
  },
  "C04": {
    "symptomWeights": {
      "diet_body": 16,
      "vitality_recovery": 8,
      "refresh": 4
    },
    "segmentWeights": {
      "male_20s": 5,
      "male_30s": 5,
      "male_40s": 3
    },
    "displayPriority": 72,
    "badges": [
      "NEW"
    ],
    "pitch": "短時間で引き締め感を出したい方、痩身系を試したい方におすすめです。",
    "category": "diet",
    "bodyParts": [
      "上半身"
    ],
    "techniques": [
      "超音波",
      "痩身"
    ],
    "defaultPricingIndex": 0
  },
  "C05": {
    "symptomWeights": {
      "leg_swelling": 4,
      "cold_poor_circulation": 4,
      "rough_skin": 8,
      "beauty_care": 8
    },
    "segmentWeights": {
      "male_20s": 2,
      "male_30s": 2,
      "male_40s": 2,
      "male_50s": 2
    },
    "displayPriority": 40,
    "badges": [],
    "pitch": "足裏の角質や足元の印象が気になる時の単品ケア向けです。",
    "category": "body",
    "bodyParts": [
      "足裏"
    ],
    "techniques": [
      "クリーム"
    ],
    "defaultPricingIndex": 0
  },
  "C06": {
    "symptomWeights": {
      "stiff_shoulders": 12,
      "lower_back": 10,
      "back_tension": 11,
      "cold_poor_circulation": 9,
      "leg_swelling": 9,
      "full_body_fatigue": 11,
      "stress_relief": 10,
      "better_sleep": 8
    },
    "segmentWeights": {
      "male_20s": 4,
      "male_30s": 5,
      "male_40s": 4,
      "male_50s": 3
    },
    "displayPriority": 70,
    "badges": [],
    "pitch": "まずは受けやすい価格帯で、全身をゆるめて整えたい方におすすめです。",
    "category": "body",
    "bodyParts": [
      "全身",
      "足裏"
    ],
    "techniques": [
      "整体",
      "オイル",
      "リフレク"
    ],
    "defaultPricingIndex": 1
  },
  "C07": {
    "symptomWeights": {
      "stiff_shoulders": 13,
      "lower_back": 12,
      "back_tension": 12,
      "full_body_fatigue": 9
    },
    "segmentWeights": {
      "male_20s": 4,
      "male_30s": 4,
      "male_40s": 4,
      "male_50s": 3
    },
    "displayPriority": 66,
    "badges": [],
    "pitch": "整体中心で、肩腰まわりをしっかり整えたい方に合いやすいコースです。",
    "category": "body",
    "bodyParts": [
      "全身"
    ],
    "techniques": [
      "整体"
    ],
    "defaultPricingIndex": 1
  },
  "C08": {
    "symptomWeights": {
      "leg_swelling": 13,
      "cold_poor_circulation": 12,
      "full_body_fatigue": 6,
      "rough_skin": 8,
      "beauty_care": 8
    },
    "segmentWeights": {
      "male_20s": 3,
      "male_30s": 3,
      "male_40s": 3,
      "male_50s": 3
    },
    "displayPriority": 62,
    "badges": [],
    "pitch": "脚の重だるさや冷えが気になる時に相性が高い足元集中ケアです。",
    "category": "body",
    "bodyParts": [
      "足裏"
    ],
    "techniques": [
      "オイル",
      "リフレク"
    ],
    "defaultPricingIndex": 0
  },
  "C09": {
    "symptomWeights": {
      "stiff_shoulders": 15,
      "lower_back": 13,
      "back_tension": 15,
      "cold_poor_circulation": 11,
      "leg_swelling": 11,
      "stress_relief": 12,
      "refresh": 8,
      "better_sleep": 12,
      "full_body_fatigue": 16,
      "eye_strain": 10,
      "vitality_recovery": 14,
      "diet_body": 6,
      "rough_skin": 8,
      "beauty_care": 8
    },
    "segmentWeights": {
      "male_30s": 5,
      "male_40s": 9,
      "male_50s": 10,
      "male_60plus": 9
    },
    "displayPriority": 94,
    "badges": [
      "おすすめ"
    ],
    "pitch": "全身疲労が強い方や、しっかり長めに整えたい方のプレミアム本命候補です。",
    "category": "total",
    "bodyParts": [
      "ヘッド",
      "フェイス",
      "全身",
      "そけい"
    ],
    "techniques": [
      "整体",
      "オイル",
      "超音波",
      "美顔器",
      "痩身"
    ],
    "defaultPricingIndex": 1
  },
  "C10": {
    "symptomWeights": {
      "hair_removal": 22,
      "stress_relief": 5,
      "cold_poor_circulation": 8,
      "full_body_fatigue": 8,
      "stiff_shoulders": 8,
      "lower_back": 8,
      "back_tension": 8,
      "leg_swelling": 8,
      "rough_skin": 8,
      "beauty_care": 8
    },
    "segmentWeights": {
      "male_20s": 3,
      "male_30s": 4,
      "male_40s": 3
    },
    "displayPriority": 92,
    "badges": [],
    "pitch": "脱毛（VIO含む）が気になる方に、最短距離でご案内したい専用候補です。",
    "category": "total",
    "bodyParts": [
      "全身"
    ],
    "techniques": [
      "整体",
      "オイル",
      "脱毛"
    ],
    "defaultPricingIndex": 3
  },
  "C11": {
    "symptomWeights": {
      "rough_skin": 20,
      "beauty_care": 8,
      "eye_strain": 8,
      "refresh": 4,
      "stress_relief": 8,
      "better_sleep": 8
    },
    "segmentWeights": {
      "male_20s": 4,
      "male_30s": 5,
      "male_40s": 4,
      "male_50s": 3
    },
    "displayPriority": 86,
    "badges": [],
    "pitch": "肌荒れ・毛穴・基本のスキンケアを整えたい方に、まずおすすめしたいフェイスコースです。",
    "category": "facial",
    "bodyParts": [
      "ヘッド",
      "フェイス"
    ],
    "techniques": [
      "フェイシャル"
    ],
    "defaultPricingIndex": 0
  },
  "C12": {
    "symptomWeights": {
      "rough_skin": 12,
      "beauty_care": 18,
      "eye_strain": 8,
      "refresh": 4,
      "stress_relief": 8,
      "better_sleep": 8
    },
    "segmentWeights": {
      "male_20s": 3,
      "male_30s": 5,
      "male_40s": 5,
      "male_50s": 4
    },
    "displayPriority": 88,
    "badges": [
      "リピNo.1"
    ],
    "pitch": "シワやたるみ、引き締め感を重視したい方に相性の高いフェイシャルです。",
    "category": "facial",
    "bodyParts": [
      "ヘッド",
      "フェイス"
    ],
    "techniques": [
      "美顔器"
    ],
    "defaultPricingIndex": 0
  },
  "C13": {
    "symptomWeights": {
      "rough_skin": 10,
      "beauty_care": 22,
      "eye_strain": 8,
      "refresh": 4,
      "stress_relief": 8,
      "better_sleep": 8
    },
    "segmentWeights": {
      "male_30s": 4,
      "male_40s": 5,
      "male_50s": 5
    },
    "displayPriority": 90,
    "badges": [
      "おすすめ"
    ],
    "pitch": "年齢サインや仕上がり感を重視したい方に向けた上位フェイシャルです。",
    "category": "facial",
    "bodyParts": [
      "ヘッド",
      "フェイス"
    ],
    "techniques": [
      "高品質コスメ"
    ],
    "defaultPricingIndex": 0
  },
  "C14": {
    "symptomWeights": {
      "stress_relief": 14,
      "better_sleep": 10,
      "refresh": 8
    },
    "segmentWeights": {
      "male_20s": 3,
      "male_30s": 4,
      "male_40s": 4
    },
    "displayPriority": 60,
    "badges": [
      "おすすめ"
    ],
    "pitch": "頭を休めたい、気持ちを整理したい時に向くメンタルケアです。",
    "category": "mental",
    "bodyParts": [],
    "techniques": [
      "アート"
    ],
    "defaultPricingIndex": 0
  },
  "C15": {
    "symptomWeights": {
      "stress_relief": 15,
      "better_sleep": 11,
      "refresh": 8
    },
    "segmentWeights": {
      "male_20s": 3,
      "male_30s": 4,
      "male_40s": 4
    },
    "displayPriority": 62,
    "badges": [
      "おすすめ"
    ],
    "pitch": "没頭する時間で気分を切り替えたい方に向くメンタルケアです。",
    "category": "mental",
    "bodyParts": [],
    "techniques": [
      "アート",
      "クラフト"
    ],
    "defaultPricingIndex": 0
  },
  "C16": {
    "symptomWeights": {
      "stress_relief": 16,
      "better_sleep": 14,
      "refresh": 9,
      "full_body_fatigue": 8,
      "stiff_shoulders": 8,
      "lower_back": 8,
      "back_tension": 8,
      "cold_poor_circulation": 8,
      "leg_swelling": 8
    },
    "segmentWeights": {
      "male_20s": 3,
      "male_30s": 4,
      "male_40s": 4,
      "male_50s": 3
    },
    "displayPriority": 68,
    "badges": [],
    "pitch": "心身どちらもほどきたい時に、体と気分転換を一度に叶えやすい組み合わせです。",
    "category": "mental",
    "bodyParts": [
      "全身",
      "足裏"
    ],
    "techniques": [
      "整体",
      "リフレク",
      "アート"
    ],
    "defaultPricingIndex": 0
  },
  "C19": {
    "symptomWeights": {
      "stiff_shoulders": 12,
      "lower_back": 11,
      "back_tension": 11,
      "cold_poor_circulation": 10,
      "leg_swelling": 11,
      "full_body_fatigue": 12,
      "stress_relief": 10,
      "better_sleep": 8,
      "postpartum_alignment": 10
    },
    "segmentWeights": {
      "female_20s": 5,
      "female_30s": 7,
      "female_40s": 6,
      "female_50s": 4,
      "female_60plus": 3
    },
    "displayPriority": 76,
    "badges": [
      "リピNo.1"
    ],
    "pitch": "全身の疲れ・むくみ・冷えをバランスよく整えたい方に向くベーシック候補です。",
    "category": "body",
    "bodyParts": [
      "全身",
      "足裏"
    ],
    "techniques": [
      "整体",
      "オイル",
      "リフレク"
    ],
    "defaultPricingIndex": 1
  },
  "C20": {
    "symptomWeights": {
      "stiff_shoulders": 13,
      "lower_back": 13,
      "back_tension": 12,
      "full_body_fatigue": 8,
      "postpartum_alignment": 18
    },
    "segmentWeights": {
      "female_20s": 4,
      "female_30s": 5,
      "female_40s": 5,
      "female_50s": 4
    },
    "displayPriority": 82,
    "badges": [],
    "pitch": "骨盤まわりや姿勢バランス、産後ケアを意識したい方に相性が高い整体系コースです。",
    "category": "body",
    "bodyParts": [
      "全身"
    ],
    "techniques": [
      "整体"
    ],
    "defaultPricingIndex": 1
  },
  "C21": {
    "symptomWeights": {
      "leg_swelling": 14,
      "cold_poor_circulation": 14,
      "full_body_fatigue": 6,
      "rough_skin": 8,
      "beauty_care": 8
    },
    "segmentWeights": {
      "female_20s": 4,
      "female_30s": 5,
      "female_40s": 5,
      "female_50s": 4
    },
    "displayPriority": 70,
    "badges": [],
    "pitch": "脚のむくみ・冷えが気になる時の足元集中ケアとしておすすめです。",
    "category": "body",
    "bodyParts": [
      "足裏"
    ],
    "techniques": [
      "オイル",
      "リフレク"
    ],
    "defaultPricingIndex": 0
  },
  "C22": {
    "symptomWeights": {
      "leg_swelling": 4,
      "cold_poor_circulation": 4,
      "rough_skin": 8,
      "beauty_care": 8
    },
    "segmentWeights": {
      "female_20s": 3,
      "female_30s": 4,
      "female_40s": 4
    },
    "displayPriority": 42,
    "badges": [],
    "pitch": "足裏の角質ケアをメインに受けたい方向けの単品メニューです。",
    "category": "body",
    "bodyParts": [
      "足裏"
    ],
    "techniques": [
      "クリーム"
    ],
    "defaultPricingIndex": 0
  },
  "C23": {
    "symptomWeights": {
      "diet_body": 18,
      "postpartum_alignment": 7,
      "refresh": 4
    },
    "segmentWeights": {
      "female_20s": 5,
      "female_30s": 6,
      "female_40s": 5
    },
    "displayPriority": 74,
    "badges": [
      "NEW"
    ],
    "pitch": "引き締め感を短時間で得たい方、痩身の入口として試したい方に向いています。",
    "category": "diet",
    "bodyParts": [
      "上半身"
    ],
    "techniques": [
      "超音波",
      "痩身"
    ],
    "defaultPricingIndex": 0
  },
  "C24": {
    "symptomWeights": {
      "stiff_shoulders": 12,
      "lower_back": 10,
      "back_tension": 11,
      "cold_poor_circulation": 10,
      "leg_swelling": 11,
      "stress_relief": 11,
      "refresh": 8,
      "full_body_fatigue": 12,
      "eye_strain": 8,
      "rough_skin": 8,
      "beauty_care": 8
    },
    "segmentWeights": {
      "female_20s": 5,
      "female_30s": 7,
      "female_40s": 7,
      "female_50s": 5
    },
    "displayPriority": 84,
    "badges": [
      "リピNo.1"
    ],
    "pitch": "体の疲れも美容感も両方欲しい時に、満足度を上げやすいトータル候補です。",
    "category": "total",
    "bodyParts": [
      "フェイス",
      "全身",
      "足裏"
    ],
    "techniques": [
      "整体",
      "オイル",
      "リフレク",
      "美顔器"
    ],
    "defaultPricingIndex": 0
  },
  "C25": {
    "symptomWeights": {
      "stiff_shoulders": 11,
      "lower_back": 10,
      "back_tension": 10,
      "cold_poor_circulation": 9,
      "leg_swelling": 10,
      "stress_relief": 10,
      "refresh": 8,
      "full_body_fatigue": 11,
      "eye_strain": 8,
      "rough_skin": 8,
      "beauty_care": 9
    },
    "segmentWeights": {
      "female_20s": 4,
      "female_30s": 7,
      "female_40s": 8,
      "female_50s": 6
    },
    "displayPriority": 86,
    "badges": [
      "おすすめ"
    ],
    "pitch": "ボディもフェイスもバランスよく入れたい方に向く上位トータルコースです。",
    "category": "total",
    "bodyParts": [
      "フェイス",
      "全身",
      "足裏"
    ],
    "techniques": [
      "整体",
      "オイル",
      "リフレク",
      "超音波",
      "美顔器"
    ],
    "defaultPricingIndex": 1
  },
  "C26": {
    "symptomWeights": {
      "stiff_shoulders": 10,
      "lower_back": 9,
      "back_tension": 9,
      "cold_poor_circulation": 8,
      "leg_swelling": 9,
      "stress_relief": 9,
      "refresh": 7,
      "full_body_fatigue": 10,
      "eye_strain": 8,
      "rough_skin": 9,
      "beauty_care": 16
    },
    "segmentWeights": {
      "female_20s": 4,
      "female_30s": 8,
      "female_40s": 9,
      "female_50s": 8
    },
    "displayPriority": 90,
    "badges": [
      "人気No.1"
    ],
    "pitch": "エイジングケアまで含めて、仕上がり感を重視したい方に向く上位候補です。",
    "category": "total",
    "bodyParts": [
      "フェイス",
      "全身",
      "足裏"
    ],
    "techniques": [
      "整体",
      "オイル",
      "リフレク",
      "美顔器"
    ],
    "defaultPricingIndex": 0
  },
  "C27": {
    "symptomWeights": {
      "rough_skin": 18,
      "beauty_care": 12,
      "eye_strain": 8,
      "refresh": 4,
      "stress_relief": 8
    },
    "segmentWeights": {
      "female_20s": 6,
      "female_30s": 8,
      "female_40s": 7,
      "female_50s": 5
    },
    "displayPriority": 88,
    "badges": [],
    "pitch": "肌荒れ・毛穴・透明感ケアを整えたい方に、まずおすすめしたいフェイシャルです。",
    "category": "facial",
    "bodyParts": [
      "フェイス"
    ],
    "techniques": [
      "美顔器"
    ],
    "defaultPricingIndex": 0
  },
  "C28": {
    "symptomWeights": {
      "rough_skin": 12,
      "beauty_care": 20,
      "eye_strain": 8,
      "refresh": 4,
      "stress_relief": 8
    },
    "segmentWeights": {
      "female_20s": 5,
      "female_30s": 8,
      "female_40s": 9,
      "female_50s": 8
    },
    "displayPriority": 92,
    "badges": [],
    "pitch": "シワ・たるみ・エイジングケアを重視したい方の本命フェイシャルです。",
    "category": "facial",
    "bodyParts": [
      "フェイス"
    ],
    "techniques": [
      "美顔器"
    ],
    "defaultPricingIndex": 0
  },
  "C29": {
    "symptomWeights": {
      "stress_relief": 14,
      "better_sleep": 10,
      "refresh": 8
    },
    "segmentWeights": {
      "female_20s": 4,
      "female_30s": 5,
      "female_40s": 5
    },
    "displayPriority": 60,
    "badges": [
      "おすすめ"
    ],
    "pitch": "頭を休めたい、気持ちを整理したい時に向くメンタルケアです。",
    "category": "mental",
    "bodyParts": [],
    "techniques": [
      "アート"
    ],
    "defaultPricingIndex": 0
  },
  "C30": {
    "symptomWeights": {
      "stress_relief": 15,
      "better_sleep": 11,
      "refresh": 8
    },
    "segmentWeights": {
      "female_20s": 4,
      "female_30s": 5,
      "female_40s": 5
    },
    "displayPriority": 62,
    "badges": [
      "おすすめ"
    ],
    "pitch": "没頭する時間で気分を切り替えたい方に向くメンタルケアです。",
    "category": "mental",
    "bodyParts": [],
    "techniques": [
      "アート",
      "クラフト"
    ],
    "defaultPricingIndex": 0
  },
  "C31": {
    "symptomWeights": {
      "stress_relief": 16,
      "better_sleep": 14,
      "refresh": 9,
      "full_body_fatigue": 8,
      "stiff_shoulders": 8,
      "lower_back": 8,
      "back_tension": 8,
      "cold_poor_circulation": 8,
      "leg_swelling": 8
    },
    "segmentWeights": {
      "female_20s": 4,
      "female_30s": 5,
      "female_40s": 5,
      "female_50s": 4
    },
    "displayPriority": 68,
    "badges": [],
    "pitch": "心身どちらもほどきたい時に、体と気分転換を一度に叶えやすい組み合わせです。",
    "category": "mental",
    "bodyParts": [
      "全身",
      "足裏"
    ],
    "techniques": [
      "整体",
      "リフレク",
      "アート"
    ],
    "defaultPricingIndex": 0
  },
  "C34": {
    "symptomWeights": {
      "diet_body": 18,
      "refresh": 4
    },
    "segmentWeights": {
      "male_20s": 4,
      "male_30s": 5,
      "male_40s": 4
    },
    "displayPriority": 76,
    "badges": [],
    "pitch": "お腹まわりや上半身を集中的に引き締めたい方に向いています。",
    "category": "diet",
    "bodyParts": [
      "上半身"
    ],
    "techniques": [
      "超音波",
      "痩身"
    ],
    "defaultPricingIndex": 0
  },
  "C33": {
    "symptomWeights": {
      "diet_body": 16,
      "cold_poor_circulation": 14,
      "leg_swelling": 12,
      "full_body_fatigue": 12,
      "rough_skin": 10,
      "stress_relief": 8,
      "refresh": 6,
      "stiff_shoulders": 5,
      "back_tension": 5
    },
    "segmentWeights": {
      "male_20s": 4,
      "male_30s": 5,
      "male_40s": 5,
      "male_50s": 3
    },
    "displayPriority": 74,
    "badges": [],
    "pitch": "全身の角質を落としてリンパを流す、巡りと引き締めをまとめて整えたい方の候補です。",
    "category": "diet",
    "bodyParts": [
      "全身"
    ],
    "techniques": [
      "スクラブ",
      "リンパ"
    ],
    "defaultPricingIndex": 1
  },
  "C17": {
    "symptomWeights": {
      "stress_relief": 16,
      "better_sleep": 12,
      "full_body_fatigue": 10,
      "refresh": 9,
      "stiff_shoulders": 8,
      "back_tension": 8,
      "cold_poor_circulation": 8,
      "lower_back": 8,
      "leg_swelling": 8,
      "rough_skin": 8,
      "beauty_care": 8
    },
    "segmentWeights": {
      "male_20s": 3,
      "male_30s": 4,
      "male_40s": 4,
      "male_50s": 3
    },
    "displayPriority": 70,
    "badges": [],
    "pitch": "アートで心をほどいてから、アロマで体までしっかり整える贅沢なセットです。",
    "category": "mental",
    "bodyParts": [
      "全身"
    ],
    "techniques": [
      "アート",
      "オイル"
    ],
    "defaultPricingIndex": 0
  },
  "C18": {
    "symptomWeights": {
      "eye_strain": 14,
      "stress_relief": 15,
      "better_sleep": 13,
      "refresh": 8
    },
    "segmentWeights": {
      "male_20s": 3,
      "male_30s": 4,
      "male_40s": 4,
      "male_50s": 3
    },
    "displayPriority": 64,
    "badges": [],
    "pitch": "アートで気持ちを整理して、ヘッドケアで頭まで軽くしたい方に向くメンタルケアです。",
    "category": "mental",
    "bodyParts": [
      "ヘッド"
    ],
    "techniques": [
      "アート",
      "ヘッド"
    ],
    "defaultPricingIndex": 0
  },
  "C32": {
    "symptomWeights": {
      "eye_strain": 14,
      "stress_relief": 15,
      "better_sleep": 13,
      "refresh": 8
    },
    "segmentWeights": {
      "female_20s": 4,
      "female_30s": 5,
      "female_40s": 5,
      "female_50s": 4
    },
    "displayPriority": 64,
    "badges": [],
    "pitch": "アートで気持ちを整理して、ヘッドケアで頭まで軽くしたい方に向くメンタルケアです。",
    "category": "mental",
    "bodyParts": [
      "ヘッド"
    ],
    "techniques": [
      "アート",
      "ヘッド"
    ],
    "defaultPricingIndex": 0
  }
};

export const OPTION_RULES = {
  "O02": {
    "symptomWeights": {
      "diet_body": 14,
      "vitality_recovery": 10,
      "refresh": 3
    },
    "displayPriority": 70,
    "badges": [
      "NEW",
      "おすすめ"
    ],
    "pitch": "引き締め感を少し足したい時に選びやすい追加オプションです。",
    "withinMinutes": 15
  },
  "O03": {
    "symptomWeights": {
      "diet_body": 18,
      "vitality_recovery": 11,
      "refresh": 4
    },
    "displayPriority": 74,
    "badges": [
      "NEW"
    ],
    "pitch": "痩身・引き締めをしっかり入れたい方向けの上位SIXPADオプションです。",
    "withinMinutes": 30
  },
  "O04": {
    "symptomWeights": {
      "stress_relief": 16,
      "better_sleep": 16,
      "eye_strain": 16,
      "refresh": 10
    },
    "displayPriority": 92,
    "badges": [
      "リピNo.1"
    ],
    "pitch": "頭・目の疲れ、不眠、ストレス対策として特に相性が高いヘッドケアです。",
    "withinMinutes": 0
  },
  "O05": {
    "symptomWeights": {
      "stress_relief": 18,
      "better_sleep": 18,
      "eye_strain": 18,
      "refresh": 10
    },
    "displayPriority": 96,
    "badges": [
      "おすすめ"
    ],
    "pitch": "頭皮までしっかり整えたい方に向く、満足度の高い上位ヘッドケアです。",
    "withinMinutes": 0
  },
  "O06": {
    "symptomWeights": {
      "vitality_recovery": 18,
      "stress_relief": 8,
      "refresh": 6
    },
    "displayPriority": 95,
    "badges": [
      "人気No.1"
    ],
    "pitch": "活力ケアをさらに高めたい方に、コースとの相乗効果を狙いやすい追加です。",
    "withinMinutes": 0
  },
  "O07": {
    "symptomWeights": {
      "rough_skin": 14,
      "beauty_care": 8,
      "eye_strain": 4
    },
    "displayPriority": 82,
    "badges": [],
    "pitch": "肌荒れや印象アップを少し足したい時に組み合わせやすいフェイス追加です。",
    "withinMinutes": 0
  },
  "O08": {
    "symptomWeights": {
      "rough_skin": 12
    },
    "displayPriority": 72,
    "badges": [],
    "pitch": "背中のざらつきや見えない肌悩みが気になる時の定番追加です。",
    "withinMinutes": 0
  },
  "O09": {
    "symptomWeights": {
      "rough_skin": 15,
      "beauty_care": 8,
      "refresh": 4
    },
    "displayPriority": 78,
    "badges": [
      "NEW"
    ],
    "pitch": "全身の肌触りや清潔感を上げたい時に満足度が高い追加です。",
    "withinMinutes": 0
  },
  "O10": {
    "symptomWeights": {
      "rough_skin": 13,
      "beauty_care": 8
    },
    "displayPriority": 76,
    "badges": [],
    "pitch": "背中ニキビや乾燥が気になる時に相性のよい追加ケアです。",
    "withinMinutes": 0
  },
  "O16": {
    "symptomWeights": {
      "diet_body": 14,
      "postpartum_alignment": 8,
      "refresh": 3
    },
    "displayPriority": 72,
    "badges": [
      "NEW",
      "おすすめ"
    ],
    "pitch": "引き締め感を少し足したい時に選びやすい追加オプションです。",
    "withinMinutes": 15
  },
  "O17": {
    "symptomWeights": {
      "diet_body": 18,
      "postpartum_alignment": 10,
      "refresh": 4
    },
    "displayPriority": 76,
    "badges": [
      "NEW"
    ],
    "pitch": "痩身・引き締めをしっかり入れたい方向けの上位SIXPADオプションです。",
    "withinMinutes": 30
  },
  "O18": {
    "symptomWeights": {
      "stress_relief": 16,
      "better_sleep": 16,
      "eye_strain": 16,
      "refresh": 10
    },
    "displayPriority": 92,
    "badges": [
      "リピNo.1"
    ],
    "pitch": "頭・目の疲れ、不眠、ストレス対策として特に相性が高いヘッドケアです。",
    "withinMinutes": 0
  },
  "O19": {
    "symptomWeights": {
      "stress_relief": 18,
      "better_sleep": 18,
      "eye_strain": 18,
      "refresh": 10
    },
    "displayPriority": 96,
    "badges": [],
    "pitch": "頭皮までしっかり整えたい方に向く、満足度の高い上位ヘッドケアです。",
    "withinMinutes": 0
  },
  "O20": {
    "symptomWeights": {
      "leg_swelling": 17,
      "cold_poor_circulation": 17,
      "full_body_fatigue": 6
    },
    "displayPriority": 90,
    "badges": [
      "人気No.1"
    ],
    "pitch": "脚の冷えやむくみをしっかり流したい時に追加価値の高いケアです。",
    "withinMinutes": 0
  },
  "O21": {
    "symptomWeights": {
      "leg_swelling": 18,
      "diet_body": 12,
      "cold_poor_circulation": 10
    },
    "displayPriority": 88,
    "badges": [],
    "pitch": "脚のむくみや重さを集中的にケアしたい時に向く追加です。",
    "withinMinutes": 0
  },
  "O22": {
    "symptomWeights": {
      "stress_relief": 17,
      "better_sleep": 17,
      "refresh": 10
    },
    "displayPriority": 94,
    "badges": [],
    "pitch": "気持ちを落ち着けて、深く休みたい時に相性が高いリラクゼーション追加です。",
    "withinMinutes": 0
  },
  "O01": {
    "symptomWeights": {
      "eye_strain": 16,
      "better_sleep": 14,
      "stress_relief": 14,
      "diet_body": 10,
      "vitality_recovery": 8,
      "refresh": 5
    },
    "displayPriority": 90,
    "badges": [
      "NEW"
    ],
    "pitch": "頭と目の疲れをケアしながら、骨盤まわりの引き締めも同時に足せる欲張りな追加です。",
    "withinMinutes": 0
  },
  "O11": {
    "symptomWeights": {
      "stiff_shoulders": 12,
      "back_tension": 12,
      "stress_relief": 8,
      "refresh": 4
    },
    "displayPriority": 70,
    "badges": [],
    "pitch": "首・肩・背中もオイルでケアして、上半身の疲れまでまとめて整えたい時に。",
    "withinMinutes": 0
  },
  "O12": {
    "symptomWeights": {
      "stiff_shoulders": 10,
      "eye_strain": 6,
      "stress_relief": 6
    },
    "displayPriority": 66,
    "badges": [],
    "pitch": "首・肩まわりだけを手軽にオイルケアしたい時の追加です。",
    "withinMinutes": 0
  }
};

export const SYMPTOM_ROUTE_BOOSTS = {
  "hair_removal": {
    "C10": 380,
    "C01": 180,
    "C02": 140,
    "C09": 40
  },
  "rough_skin": {
    "C11": 320,
    "C27": 300,
    "C12": 140,
    "C13": 110,
    "C28": 160,
    "C26": 80,
    "C25": 70,
    "C24": 50,
    "O07": 150,
    "O08": 100,
    "O10": 120,
    "O09": 120,
    "C33": 120
  },
  "beauty_care": {
    "C12": 360,
    "C13": 340,
    "C11": 110,
    "C28": 340,
    "C27": 170,
    "C26": 180,
    "C25": 110,
    "C24": 60,
    "O09": 70,
    "O10": 80
  },
  "vitality_recovery": {
    "C03": 280,
    "C02": 240,
    "C09": 190,
    "C01": 70,
    "O06": 300,
    "O03": 90,
    "O02": 70
  },
  "better_sleep": {
    "C02": 150,
    "C03": 130,
    "C01": 80,
    "C16": 20,
    "C31": 20,
    "O04": 260,
    "O05": 300,
    "O18": 260,
    "O19": 300,
    "O22": 180,
    "C18": 170,
    "C32": 170,
    "C17": 60
  },
  "stress_relief": {
    "C01": 100,
    "C02": 120,
    "C14": 20,
    "C15": 24,
    "C16": 30,
    "C29": 20,
    "C30": 24,
    "C31": 30,
    "O04": 260,
    "O05": 280,
    "O18": 260,
    "O19": 280,
    "O22": 180,
    "C17": 120,
    "C18": 110,
    "C32": 110
  },
  "eye_strain": {
    "C02": 120,
    "C01": 60,
    "O04": 240,
    "O05": 260,
    "O18": 240,
    "O19": 260,
    "C11": 50,
    "C12": 80,
    "C13": 80,
    "C27": 50,
    "C28": 50,
    "C18": 200,
    "C32": 200,
    "C17": 40
  },
  "postpartum_alignment": {
    "C20": 340,
    "C19": 220,
    "C23": 60,
    "O17": 120,
    "O16": 90
  },
  "leg_swelling": {
    "C08": 160,
    "C21": 180,
    "O20": 220,
    "O21": 200,
    "C33": 180
  },
  "cold_poor_circulation": {
    "C08": 150,
    "C21": 180,
    "O20": 220,
    "O21": 150,
    "C33": 200
  },
  "diet_body": {
    "C34": 240,
    "C04": 210,
    "C23": 210,
    "O03": 150,
    "O17": 150,
    "O02": 90,
    "O16": 90,
    "C33": 260
  }
};

export const CATEGORY_ROUTE_BOOSTS = {
  "rough_skin": {
    "facial": 110,
    "total": 20
  },
  "beauty_care": {
    "facial": 130,
    "total": 20
  },
  "hair_removal": {},
  "vitality_recovery": {
    "recovery": 90,
    "body": 10
  },
  "better_sleep": {
    "recovery": 55,
    "mental": 4,
    "body": 25
  },
  "stress_relief": {
    "body": 35,
    "recovery": 45,
    "mental": 0,
    "total": 10
  },
  "eye_strain": {
    "recovery": 40,
    "facial": 25,
    "total": 10
  },
  "postpartum_alignment": {
    "body": 50
  },
  "leg_swelling": {
    "body": 35,
    "total": 30
  },
  "cold_poor_circulation": {
    "body": 35,
    "total": 30
  },
  "diet_body": {
    "diet": 90
  }
};

export const OPTION_COURSE_BOOSTS = {
  "C01": {
    "O04": 24,
    "O05": 32,
    "O07": 36,
    "O08": 42,
    "O10": 48,
    "O09": 42,
    "O06": 52
  },
  "C02": {
    "O04": 28,
    "O05": 38,
    "O07": 28,
    "O08": 38,
    "O10": 44,
    "O09": 38,
    "O06": 56
  },
  "C03": {
    "O05": 20,
    "O02": 28,
    "O03": 38
  },
  "C34": {
    "O02": 36,
    "O03": 48
  },
  "C09": {
    "O05": 24,
    "O08": 38,
    "O10": 44,
    "O09": 38,
    "O02": 28,
    "O03": 38,
    "O06": 56
  },
  "C19": {
    "O20": 58,
    "O21": 52,
    "O18": 22,
    "O19": 28,
    "O16": 24,
    "O17": 34
  },
  "C20": {
    "O20": 44,
    "O21": 44,
    "O18": 16,
    "O19": 22,
    "O16": 28,
    "O17": 38
  },
  "C21": {
    "O20": 64,
    "O21": 64
  },
  "C24": {
    "O20": 42,
    "O18": 20,
    "O19": 24,
    "O16": 20,
    "O17": 26
  },
  "C25": {
    "O20": 36,
    "O18": 16,
    "O19": 20,
    "O16": 16,
    "O17": 22
  },
  "C26": {
    "O20": 36,
    "O18": 16,
    "O19": 20,
    "O16": 16,
    "O17": 22
  },
  "C17": {
    "O04": 24,
    "O05": 32,
    "O07": 36,
    "O08": 42,
    "O10": 48,
    "O09": 42,
    "O06": 52
  },
  "C18": {
    "O02": 20,
    "O03": 30
  },
  "C32": {
    "O16": 20,
    "O17": 30
  },
  "C33": {
    "O01": 24
  }
};

export const FEATURE_EXTRA_TAGS = {
  "C03": [
    "vitality",
    "groin"
  ],
  "O06": [
    "vitality",
    "groin"
  ],
  "C02": [
    "vitality",
    "sleep"
  ],
  "C04": [
    "slimming",
    "metabolism",
    "vitality"
  ],
  "C23": [
    "slimming",
    "metabolism",
    "vitality"
  ],
  "O02": [
    "slimming",
    "metabolism",
    "vitality"
  ],
  "O03": [
    "slimming",
    "metabolism",
    "vitality"
  ],
  "O16": [
    "slimming",
    "metabolism",
    "vitality"
  ],
  "O17": [
    "slimming",
    "metabolism",
    "vitality"
  ],
  "O01": [
    "head",
    "eye_care",
    "sleep",
    "head_relax",
    "slimming",
    "metabolism"
  ],
  "O04": [
    "head",
    "eye_care",
    "sleep",
    "head_relax"
  ],
  "O05": [
    "head",
    "eye_care",
    "sleep",
    "head_relax"
  ],
  "O18": [
    "head",
    "eye_care",
    "sleep",
    "head_relax"
  ],
  "O19": [
    "head",
    "eye_care",
    "sleep",
    "head_relax"
  ],
  "C18": [
    "head",
    "eye_care",
    "sleep",
    "head_relax"
  ],
  "C32": [
    "head",
    "eye_care",
    "sleep",
    "head_relax"
  ],
  "C11": [
    "face",
    "eye_care",
    "skin_texture"
  ],
  "C27": [
    "face",
    "eye_care",
    "skin_texture"
  ],
  "O07": [
    "face",
    "eye_care",
    "skin_texture"
  ],
  "C12": [
    "face",
    "eye_care",
    "antiaging"
  ],
  "C13": [
    "face",
    "eye_care",
    "antiaging"
  ],
  "C28": [
    "face",
    "eye_care",
    "antiaging"
  ],
  "C26": [
    "antiaging"
  ],
  "C25": [
    "antiaging"
  ],
  "C24": [
    "face"
  ],
  "C09": [
    "face"
  ],
  "C10": [
    "hair_removal"
  ],
  "O20": [
    "legs",
    "circulation"
  ],
  "O21": [
    "legs",
    "circulation"
  ],
  "C08": [
    "legs",
    "circulation"
  ],
  "C21": [
    "legs",
    "circulation"
  ],
  "C33": [
    "skin_texture",
    "circulation"
  ],
  "O08": [
    "skin_texture"
  ],
  "O09": [
    "skin_texture"
  ],
  "O10": [
    "skin_texture"
  ],
  "O22": [
    "sleep",
    "mind"
  ],
  "C07": [
    "alignment"
  ],
  "C20": [
    "alignment"
  ]
};

// セット系コース（リラックスセット／メンズマックス／アート＆リラックスセット／シンデレラ系）
// 症状バッジの範囲が広いため、複数症状の選択時に複合ボーナスで自然に上位へ来やすくする
export const SET_COURSE_IDS = new Set([
  "C06",
  "C09",
  "C16",
  "C19",
  "C24",
  "C25",
  "C26",
  "C31"
]);
