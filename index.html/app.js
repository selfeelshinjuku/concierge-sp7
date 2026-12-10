import { formatDuration, formatPrice, sumBy, badgeClass } from './utils.js';
import { pickRecommendedCourses, pickRecommendedOptions } from './recommendation.js';
import { APP_CONFIG } from './config.js';
import { buildItems, ngPairKey, isNgCategoryPair } from './master-adapter.js';
import { FEATURE_EXTRA_TAGS } from './matching.js';

const AGE_GROUPS = [
  { id: 'u19', label: '〜19', age: 19 },
  { id: '20s', label: '20〜29', age: 25 },
  { id: '30s', label: '30〜39', age: 35 },
  { id: '40s', label: '40〜49', age: 45 },
  { id: '50s', label: '50〜59', age: 55 },
  { id: '60plus', label: '60〜', age: 65 },
];

const STATUS_OPTIONS = [
  { id: 'はじめて', desc: 'はじめてのご利用の方。初回価格があるコースは初回価格でご案内します。' },
  { id: '2回目', desc: '2回目のご利用の方。' },
  { id: '3回目以上', desc: '3回目以上のご利用の方。' },
];

const MAX_SYMPTOMS = 4;
const MIN_SYMPTOMS = 2;

const STEPS = ['intro', 'gender', 'age', 'status', 'symptoms', 'courses', 'duration', 'combination', 'options', 'confirm'];
const BADGE_ORDER = { NEW: 1, '人気No.1': 2, 'リピNo.1': 3, 'おすすめ': 4, '限定': 5 };

const state = {
  step: 'intro',
  symptoms: [],
  user: {
    gender: null,
    age: null,
    ageGroup: null,
    ageLabel: '',
  },
  status: null,
  selectedCourseBases: [],
  selectedCourses: [],
  selectedOptions: [],
  // データ読み込みが完了するまでは null（未読み込み）。
  // 空オブジェクトで初期化すると「読み込み済み」と誤判定し、
  // データが無いままウィザードへ進めてしまうため、必ず null から始める。
  data: null,
};

const elements = {
  introCard: document.getElementById('introCard'),
  introMessage: document.getElementById('introMessage'),
  wizardSection: document.getElementById('wizardSection'),
  stepMessage: document.getElementById('stepMessage'),
  stepPanel: document.getElementById('stepPanel'),
  startButton: document.getElementById('startButton'),
  backButton: document.getElementById('backButton'),
  resetButtonTop: document.getElementById('resetButtonTop'),
  resetButtonBottom: document.getElementById('resetButtonBottom'),
  totalDuration: document.getElementById('totalDuration'),
  totalPrice: document.getElementById('totalPrice'),
  selectionSummary: document.getElementById('selectionSummary'),
  choiceCardTemplate: document.getElementById('choiceCardTemplate'),
};

async function loadJSON(path) {
  const response = await fetch(path, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Failed to load ${path}`);
  return response.json();
}

async function loadMaster() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), APP_CONFIG.masterFetchTimeoutMs);
  try {
    const response = await fetch(APP_CONFIG.masterUrl, { cache: 'no-store', signal: controller.signal });
    if (!response.ok) throw new Error(`master fetch failed: ${response.status}`);
    const data = await response.json();
    if (!data || !Array.isArray(data.courses)) throw new Error('master data invalid');
    return data;
  } catch (error) {
    console.warn('マスター取得に失敗したため、同梱データへフォールバックします', error);
    return loadJSON(APP_CONFIG.masterFallbackUrl);
  } finally {
    clearTimeout(timer);
  }
}

async function bootstrap() {
  const [symptoms, messages, master] = await Promise.all([
    loadJSON('./assets/symptoms.json'),
    loadJSON('./assets/scenario_messages.json'),
    loadMaster(),
  ]);

  const items = buildItems(master);
  state.data = {
    symptoms: symptoms.symptoms || [],
    courses: items.courses,
    options: items.options,
    ngPairKeys: items.ngPairKeys,
    messages,
  };

  renderIntro();
  updateSummary();
}

function bindEvents() {
  elements.startButton.addEventListener('click', async () => {
    if (!state.data) {
      // データ読み込み完了までは進めない。読み込み中なら完了を待ち、
      // 失敗していたら（data が null のまま）ここで止まる。
      elements.startButton.disabled = true;
      try { await bootstrapPromise; } catch (error) { /* bootstrap側でエラー表示 */ }
      elements.startButton.disabled = !state.data;
      if (!state.data) return;
    }
    goToStep('gender');
  });
  elements.backButton.addEventListener('click', goBack);
  elements.resetButtonTop.addEventListener('click', resetAll);
  elements.resetButtonBottom.addEventListener('click', resetAll);
}

function goBack() {
  const index = STEPS.indexOf(state.step);
  if (index <= 1) {
    resetAll();
    return;
  }

  if (state.step === 'courses' || state.step === 'symptoms') {
    state.selectedCourseBases = [];
    state.selectedCourses = [];
    state.selectedOptions = [];
  }

  goToStep(STEPS[index - 1]);
}

function resetAll() {
  state.step = 'intro';
  state.symptoms = [];
  state.user = {
    gender: null,
    age: null,
    ageGroup: null,
    ageLabel: '',
  };
  state.status = null;
  state.selectedCourseBases = [];
  state.selectedCourses = [];
  state.selectedOptions = [];
  renderIntro();
  updateSummary();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function goToStep(step) {
  state.step = step;
  elements.introCard.classList.toggle('hidden', step !== 'intro');
  elements.wizardSection.classList.toggle('hidden', step === 'intro');

  if (step === 'intro') {
    renderIntro();
    updateSummary();
    return;
  }

  renderStep();
  updateSummary();
  scrollToWizardTop();
}

function scrollToWizardTop() {
  requestAnimationFrame(() => {
    const top = elements.wizardSection.getBoundingClientRect().top + window.scrollY - 8;
    window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
  });
}

function renderIntro() {
  const messages = state.data?.messages?.messages;
  if (!messages) return;
  elements.introCard.classList.remove('hidden');
  elements.wizardSection.classList.add('hidden');
  elements.introMessage.innerHTML = messages.start.map(line => `<p>${line}</p>`).join('');
}

function renderStep() {
  const messages = state.data?.messages?.messages || {};
  elements.stepPanel.innerHTML = '';

  if (state.step === 'gender') {
    elements.stepMessage.innerHTML = `<p>${messages.genderPrompt || 'まずは性別をお選びください。'}</p>`;
    renderGender();
    return;
  }

  if (state.step === 'age') {
    elements.stepMessage.innerHTML = `<p>${messages.agePrompt || '続いて年代をお選びください。年代に合わせてコースの並び順を整えます。'}</p>`;
    renderAge();
    return;
  }

  if (state.step === 'status') {
    elements.stepMessage.innerHTML = `<p>${messages.statusPrompt || 'ご利用ははじめてですか？'}</p>`;
    renderStatus();
    return;
  }

  if (state.step === 'symptoms') {
    elements.stepMessage.innerHTML = (messages.symptomPrompt || ['今のお悩みや症状に近いものを選んでください。'])
      .map(line => `<p>${line}</p>`)
      .join('');
    renderSymptoms();
    return;
  }

  if (state.step === 'courses') {
    elements.stepMessage.innerHTML = `<p>${buildEmpathyMessage()}</p><p>${messages.coursePrompt || '相性のよいコースから順番にご紹介します。最大2つまで選べます。'}</p>`;
    renderCourses();
    return;
  }

  if (state.step === 'duration') {
    elements.stepMessage.innerHTML = `<p>${messages.durationPrompt || '選んだコースの時間をお選びください。'}</p>`;
    renderDuration();
    return;
  }

  if (state.step === 'combination') {
    elements.stepMessage.innerHTML = `<p>${messages.comboPrompt || 'コースにオプションを追加して、あなたの症状やお悩みに適したカスタムのご提案です。'}</p>`;
    renderCombination();
    return;
  }

  if (state.step === 'options') {
    elements.stepMessage.innerHTML = `<p>${messages.optionPrompt || '気になるオプションを一覧から追加できます。'}</p><p>${messages.optionSkipNote || '不要の場合は、ページ下の「最終確認へ進む」ボタンで次にすすんでください。'}</p><p>${messages.optionSelection || 'オプションは原則コース時間内で対応します。必要なものをお選びください。'}</p>`;
    renderOptions();
    return;
  }

  if (state.step === 'confirm') {
    const finalMessage = isFirstTime()
      ? (messages.finalConfirm || 'ありがとうございます。最終確認です。')
      : (messages.finalConfirmRepeat || 'かなり絞れてきました。今の内容なら、満足度の高い組み合わせになっています。');
    elements.stepMessage.innerHTML = `<p>${finalMessage}</p><p>${messages.formGuide || '内容をご確認のうえ、予約ページへ進んでください。'}</p>`;
    renderConfirm();
  }
}

function renderGender() {
  const selected = state.user.gender;
  elements.stepPanel.innerHTML = `
    <h2 class="step-title">性別を選択</h2>
    <p class="step-subtitle">性別に応じて、症状項目とコース候補を出し分けます。</p>
    <div class="choice-grid" id="genderGrid"></div>
    <div class="inline-actions">
      <button class="inline-button primary" id="genderNextButton">次へ進む</button>
    </div>
  `;

  const grid = document.getElementById('genderGrid');
  [
    { id: 'male', title: '男性', desc: '' },
    { id: 'female', title: '女性', desc: '' },
  ].forEach(item => {
    const card = createChoiceCard({
      title: item.title,
      meta: '',
      desc: item.desc,
      note: selected === item.id ? '選択中' : '',
      badges: [],
      active: selected === item.id,
    });

    card.addEventListener('click', () => {
      state.user.gender = item.id;
      sanitizeSymptomsForGender();
      renderStep();
    });

    grid.appendChild(card);
  });

  document.getElementById('genderNextButton').addEventListener('click', () => {
    if (!state.user.gender) {
      alert('性別を選択してください。');
      return;
    }
    goToStep('age');
  });
}

function renderAge() {
  elements.stepPanel.innerHTML = `
    <h2 class="step-title">年代を選択</h2>
    <p class="step-subtitle">〜19、20〜29、30〜39、40〜49、50〜59、60〜 の中からお選びください。</p>
    <div class="choice-grid" id="ageGrid"></div>
    <div class="inline-actions">
      <button class="inline-button primary" id="ageNextButton">次へ進む</button>
    </div>
  `;

  const grid = document.getElementById('ageGrid');
  AGE_GROUPS.forEach(group => {
    const isActive = state.user.ageGroup === group.id;
    const card = createChoiceCard({
      title: group.label,
      meta: '',
      desc: isActive ? '選択中です。' : 'この年代に合わせて並び順を調整します。',
      note: '',
      badges: [],
      active: isActive,
    });

    card.addEventListener('click', () => {
      state.user.age = group.age;
      state.user.ageGroup = group.id;
      state.user.ageLabel = group.label;
      renderStep();
    });

    grid.appendChild(card);
  });

  document.getElementById('ageNextButton').addEventListener('click', () => {
    if (!state.user.ageGroup) {
      alert('年代を選択してください。');
      return;
    }
    goToStep('status');
  });
}

function renderStatus() {
  elements.stepPanel.innerHTML = `
    <h2 class="step-title">ご利用について</h2>
    <p class="step-subtitle">はじめての方は、初回価格のあるコースを初回価格でご案内します。</p>
    <div class="choice-grid" id="statusGrid"></div>
    <div class="inline-actions">
      <button class="inline-button primary" id="statusNextButton">症状を選ぶ</button>
    </div>
  `;

  const grid = document.getElementById('statusGrid');
  STATUS_OPTIONS.forEach(option => {
    const isActive = state.status === option.id;
    const card = createChoiceCard({
      title: option.id,
      meta: '',
      desc: option.desc,
      note: isActive ? '選択中' : '',
      badges: [],
      active: isActive,
    });

    card.addEventListener('click', () => {
      const changed = state.status !== option.id;
      state.status = option.id;
      if (changed) {
        // 初回価格の適用が変わるため、選択済みコースの価格を付け直す
        syncSelectedCourses();
        updateSummary();
      }
      renderStep();
    });

    grid.appendChild(card);
  });

  document.getElementById('statusNextButton').addEventListener('click', () => {
    if (!state.status) {
      alert('ご利用の回数を選択してください。');
      return;
    }
    goToStep('symptoms');
  });
}

function renderSymptoms() {
  const visibleSymptoms = getVisibleSymptoms();
  elements.stepPanel.innerHTML = `
    <h2 class="step-title">症状を選択</h2>
    <p class="step-subtitle">${state.user.gender === 'male' ? '男性向けの症状項目' : '女性向けの症状項目'}を表示しています。特に近いものを${MIN_SYMPTOMS}〜${MAX_SYMPTOMS}個選んでください。</p>
    <div class="choice-grid" id="symptomGrid"></div>
    <div class="inline-actions">
      <button class="inline-button primary" id="symptomNextButton">おすすめコースを見る</button>
    </div>
  `;

  const grid = document.getElementById('symptomGrid');
  visibleSymptoms.forEach(symptom => {
    const categoryLabel = symptom.category === 'face' ? 'フェイス' : 'ボディ';
    const isActive = state.symptoms.includes(symptom.id);
    const card = createChoiceCard({
      title: symptom.label,
      meta: categoryLabel,
      desc: '',
      note: isActive ? '選択中' : '',
      badges: [],
      active: isActive,
    });

    card.addEventListener('click', () => {
      if (!isActive && state.symptoms.length >= MAX_SYMPTOMS) {
        alert(`症状は${MAX_SYMPTOMS}つまで選べます。`);
        return;
      }
      state.symptoms = isActive
        ? state.symptoms.filter(id => id !== symptom.id)
        : [...state.symptoms, symptom.id];
      renderStep();
    });

    grid.appendChild(card);
  });

  document.getElementById('symptomNextButton').addEventListener('click', () => {
    if (state.symptoms.length < MIN_SYMPTOMS) {
      alert(`お悩みの症状を${MIN_SYMPTOMS}つ以上選択してください。`);
      return;
    }
    state.selectedCourseBases = [];
    state.selectedCourses = [];
    state.selectedOptions = [];
    goToStep('courses');
  });
}

function renderCourses() {
  const rankedCourses = pickRecommendedCourses(state.data.courses, state.user, state.symptoms);
  const selectedIds = getSelectedCourseIds();
  const recommended = rankedCourses.slice(0, 6);
  const selectedCourse = state.selectedCourseBases.length === 1 ? state.selectedCourseBases[0] : null;
  const selectedMarkup = state.selectedCourses.length
    ? `<div class="selected-course-box">
        <strong>選択中のコース</strong>
        <div class="selected-course-list">${state.selectedCourses
          .map(
            course => `
              <div class="selected-course-item">
                <div>
                  <div class="selected-course-name">${course.name}</div>
                  <div class="compact-meta">${formatDuration(course.durationMinutes)} / ${formatPrice(course.price)}</div>
                </div>
                <button class="remove-button" type="button" data-remove-course="${course.id}">外す</button>
              </div>
            `
          )
          .join('')}</div>
      </div>`
    : `<div class="helper-box"><strong>まずは本命コースを1つ選択</strong><p>${isFirstTime() ? '初回の方でも迷いにくいように、今の症状に対して相性が高い順で6件までに絞って表示しています。' : '今の症状に対して相性が高い順で、6件までに絞って表示しています。'}</p></div>`;

  const companionCandidates = selectedCourse ? getComplementaryCourseSuggestions(selectedCourse, 3) : [];
  const replacementCandidate = selectedCourse && state.selectedCourseBases.length === 1 ? getReplacementCourseSuggestion(selectedCourse) : null;
  const missingLabels = selectedCourse ? getMissingSymptomLabels([selectedCourse]) : [];

  const companionMarkup = companionCandidates.length
    ? `
      <div class="helper-box">
        <strong>もう1コース追加するなら</strong>
        <p>${missingLabels.length ? `${missingLabels.join('、')}を補いやすい候補を先にご案内しています。` : '今のコースで足りない部分を補いやすい候補を先にご案内しています。'}</p>
        <div class="course-chip-list">${companionCandidates
          .map(
            course => `<button class="course-chip" type="button" data-add-course="${course.id}">${course.name}</button>`
          )
          .join('')}</div>
      </div>
    `
    : '';

  const replacementMarkup = replacementCandidate
    ? `
      <div class="helper-box helper-box-strong">
        <strong>1つでまとめて整えるなら</strong>
        <p>${replacementCandidate._replacementReason}</p>
        <div class="inline-actions compact-actions">
          <button class="inline-button ghost" type="button" data-replace-course="${replacementCandidate.id}">${replacementCandidate.name}へ切り替える</button>
        </div>
      </div>
    `
    : '';

  elements.stepPanel.innerHTML = `
    <h2 class="step-title">おすすめコース</h2>
    <p class="step-subtitle">まずは本命候補を1つ選び、必要なら足りない部分を補う2つ目を追加できます。</p>
    ${selectedMarkup}
    ${companionMarkup}
    ${replacementMarkup}
    <div class="choice-grid" id="courseGrid"></div>
    <div class="inline-actions">
      <button class="inline-button primary" id="courseNextButton">選択したコースの時間を選ぶ</button>
    </div>
  `;

  const grid = document.getElementById('courseGrid');
  if (!recommended.length) {
    grid.innerHTML = '<div class="error-box">条件に合うコースがありません。年代・性別・症状の組み合わせをご確認ください。</div>';
  } else {
    recommended.forEach(course => {
      const active = selectedIds.includes(course.id);
      const card = createChoiceCard({
        title: course.name,
        meta: getCourseMetaText(course),
        desc: course.description,
        note: active ? '選択中' : buildCourseReason(course),
        badges: course.badges || [],
        active,
      });

      card.addEventListener('click', () => toggleCourseSelection(course));
      grid.appendChild(card);
    });
  }

  document.querySelectorAll('[data-add-course]').forEach(button => {
    button.addEventListener('click', () => {
      const course = state.data.courses.find(item => item.id === button.dataset.addCourse);
      if (course) toggleCourseSelection(course, true);
    });
  });

  document.querySelectorAll('[data-replace-course]').forEach(button => {
    button.addEventListener('click', () => replaceSelectedCourse(button.dataset.replaceCourse));
  });

  document.querySelectorAll('[data-remove-course]').forEach(button => {
    button.addEventListener('click', () => {
      removeCourseSelection(button.dataset.removeCourse);
      renderStep();
      updateSummary();
    });
  });

  document.getElementById('courseNextButton').addEventListener('click', () => {
    if (!state.selectedCourseBases.length) {
      alert('コースを1つ以上選択してください。');
      return;
    }
    goToStep('duration');
  });
}

function renderDuration() {
  if (!state.selectedCourseBases.length) {
    goToStep('courses');
    return;
  }

  elements.stepPanel.innerHTML = `
    <h2 class="step-title">時間を選択</h2>
    <p class="step-subtitle">選択した各コースのご希望時間を選んでください。</p>
    <div class="course-stack" id="durationStack"></div>
    <div class="inline-actions">
      <button class="inline-button primary" id="durationNextButton">カスタマイズのご提案を見る</button>
    </div>
  `;

  const stack = document.getElementById('durationStack');
  state.selectedCourseBases.forEach(course => {
    const pricingOptions = getSortedPricingOptions(course);
    const selectedCourse = getSelectedCourseById(course.id) || applyCoursePricing(course, getDefaultPricing(course));
    const section = document.createElement('section');
    section.className = 'duration-section';
    section.innerHTML = `
      <div class="selected-course-box">
        <strong>${course.name}</strong>
        <div class="compact-meta">${course.description}</div>
      </div>
      <div class="choice-grid" id="durationGrid-${course.id}"></div>
    `;
    stack.appendChild(section);

    const grid = section.querySelector(`#durationGrid-${course.id}`);

    pricingOptions.forEach((pricing, index) => {
      const isActive = Number(selectedCourse.selectedPricing?.masterIndex) === Number(pricing.masterIndex);
      const pricingGuide = getPricingGuide(course, pricingOptions, index);
      const displayPrice = effectivePrice(pricing.price, pricing.firstPrice);
      const isFirstPrice = displayPrice !== Number(pricing.price || 0);
      const card = createChoiceCard({
        title: `${formatDuration(pricing.durationMinutes)} / ${formatPrice(displayPrice)}`,
        meta: pricingGuide.label ? `${course.name} / ${pricingGuide.label}` : course.name,
        desc: pricing.note || pricingGuide.description,
        note: isActive ? '選択中' : isFirstPrice ? '初回価格' : pricingGuide.recommended ? 'おすすめ' : '',
        badges: [],
        active: isActive,
      });

      card.addEventListener('click', () => {
        setCoursePricing(course.id, pricing);
        renderStep();
        updateSummary();
      });

      grid.appendChild(card);
    });
  });

  document.getElementById('durationNextButton').addEventListener('click', () => goToStep('combination'));
}

function renderCombination() {
  const selectedCourseIds = getSelectedCourseIds();
  const selectedCourseSummary = state.selectedCourses
    .map(course => `${course.name}（${formatDuration(course.durationMinutes)} / ${formatPrice(course.price)}）`)
    .join(' / ');
  const hasSingleCourse = state.selectedCourseBases.length === 1;
  const primaryCourse = hasSingleCourse ? state.selectedCourseBases[0] : null;
  const complementaryCourses = primaryCourse ? getComplementaryCourseSuggestions(primaryCourse, 2) : [];
  const replacementCandidate = primaryCourse ? getReplacementCourseSuggestion(primaryCourse) : null;
  const recommendedOptions = getComplementaryOptionSuggestions(selectedCourseIds, 3);
  const missingLabels = getMissingSymptomLabels(state.selectedCourseBases);

  const insightMarkup = missingLabels.length
    ? `<div class="helper-box"><strong>今のコースに追加すると相性がよいポイント</strong><p>${missingLabels.join('、')}を補う提案を優先しています。</p></div>`
    : '<div class="helper-box"><strong>今のコースでかなり整えやすい状態です</strong><p>ここでは満足度をさらに高めやすい追加候補だけを絞ってご案内します。</p></div>';

  const complementaryCourseMarkup = hasSingleCourse && complementaryCourses.length
    ? `
      <div class="combo-section">
        <h3 class="combo-section-title">不足を補いやすい追加コース</h3>
        <div class="combo-list">${complementaryCourses
          .map(course => `
            <div class="combo-card">
              <strong>${course.name}</strong>
              <div>${course.description}</div>
              <div class="compact-meta">${getCourseMetaText(course)}</div>
              <div class="combo-note">${course._comboReason || buildCourseReason(course)}</div>
              <div class="inline-actions compact-actions">
                <button class="inline-button primary combo-add-course-button" type="button" data-add-course-from-combo="${course.id}">2つ目のコースに追加</button>
              </div>
            </div>
          `)
          .join('')}</div>
      </div>
    `
    : '';

  const replacementMarkup = hasSingleCourse && replacementCandidate
    ? `
      <div class="helper-box helper-box-strong">
        <strong>1つでまとめるならこちらも有力です</strong>
        <p>${replacementCandidate._replacementReason}</p>
        <div class="inline-actions compact-actions">
          <button class="inline-button ghost" type="button" data-replace-course="${replacementCandidate.id}">${replacementCandidate.name}へ変更する</button>
        </div>
      </div>
    `
    : '';

  const optionMarkup = recommendedOptions.length
    ? `
      <div class="combo-section">
        <h3 class="combo-section-title">オプションで補うなら</h3>
        <div class="combo-list">${recommendedOptions
          .map(option => {
            const active = state.selectedOptions.some(item => item.id === option.id);
            return `
              <div class="combo-card">
                <strong>${option.name}</strong>
                <div>${option.description}</div>
                <div class="compact-meta">${getOptionMetaText(option)}</div>
                <div class="combo-note">${option._comboReason || option.conciergePitch || option.notes || ''}</div>
                <div class="inline-actions compact-actions">
                  <button class="inline-button ${active ? 'ghost' : 'primary'} combo-select-button" type="button" data-option-id="${option.id}">
                    ${active ? '提案から外す' : 'この提案を追加'}
                  </button>
                </div>
              </div>
            `;
          })
          .join('')}</div>
      </div>
    `
    : '<div class="helper-box">今のコース内容に対して、優先度の高いオプション提案はありません。このまま一覧へ進めます。</div>';

  elements.stepPanel.innerHTML = `
    <h2 class="step-title">カスタマイズのご提案</h2>
    <p class="step-subtitle">今選ばれているコースで足りない部分を補いやすい追加コース・オプションを優先してご案内します。オプションは、選択中のコースに追加できるものだけを表示しています。</p>
    <div class="selected-course-box current-course-highlight">
      <strong>現在のコース</strong>
      <div class="current-course-text">${selectedCourseSummary}</div>
    </div>
    ${insightMarkup}
    ${complementaryCourseMarkup}
    ${replacementMarkup}
    ${optionMarkup}
    <div class="inline-actions">
      <button class="inline-button ghost" id="goOptionsButton">オプション一覧から選ぶ</button>
      <button class="inline-button primary" id="comboNextButton">最終確認へ進む</button>
    </div>
  `;

  document.querySelectorAll('.combo-select-button').forEach(button => {
    button.addEventListener('click', () => {
      const option = state.data.options.find(item => item.id === button.dataset.optionId);
      if (!option) return;
      toggleOptionSelection(option);
      renderStep();
      updateSummary();
    });
  });

  document.querySelectorAll('[data-add-course-from-combo]').forEach(button => {
    button.addEventListener('click', () => addCourseFromCombination(button.dataset.addCourseFromCombo));
  });

  document.querySelectorAll('[data-replace-course]').forEach(button => {
    button.addEventListener('click', () => replaceSelectedCourse(button.dataset.replaceCourse, true));
  });

  document.getElementById('goOptionsButton').addEventListener('click', () => goToStep('options'));
  document.getElementById('comboNextButton').addEventListener('click', () => goToStep('confirm'));
}

function renderOptions() {
  const selectedCourseIds = getSelectedCourseIds();
  const recommended = getOptionSuggestionsForStep(selectedCourseIds, 6);

  elements.stepPanel.innerHTML = `
    <h2 class="step-title">おすすめオプション</h2>
    <p class="step-subtitle">選択中のコースに追加できて、今の症状との相性が高いものを優先表示しています。複数選択できます。</p>
    <div class="choice-grid" id="optionGrid"></div>
    <div class="inline-actions">
      <button class="inline-button primary" id="optionNextButton">最終確認へ進む</button>
    </div>
  `;

  const grid = document.getElementById('optionGrid');
  if (!recommended.length) {
    grid.innerHTML = '<div class="helper-box">選択中のコースに対応するオプションはありません。このまま進めます。</div>';
  } else {
    recommended.forEach(option => {
      const active = state.selectedOptions.some(item => item.id === option.id);
      const card = createChoiceCard({
        title: option.name,
        meta: getOptionMetaText(option),
        desc: option.description,
        note: active ? '選択中' : buildOptionReason(option),
        badges: option.badges || [],
        active,
      });

      card.addEventListener('click', () => {
        toggleOptionSelection(option);
        renderStep();
        updateSummary();
      });

      grid.appendChild(card);
    });
  }

  document.getElementById('optionNextButton').addEventListener('click', () => goToStep('confirm'));
}

function renderConfirm() {
  const courseLines = state.selectedCourses.length
    ? state.selectedCourses
        .map(course => `<li>コース: ${course.name}（${formatDuration(course.durationMinutes)} / ${formatPrice(course.price)}）</li>`)
        .join('')
    : '<li>コース: 未選択</li>';

  const optionLines = state.selectedOptions.length
    ? state.selectedOptions.map(option => `<li>オプション: ${option.name}（${getOptionMetaText(option)}）</li>`).join('')
    : '<li>オプション: なし</li>';

  const totalMinutes = getTotalMinutes();
  const totalPrice = getTotalPrice();
  const handoffUrl = buildHandoffUrl();

  elements.stepPanel.innerHTML = `
    <h2 class="step-title">最終確認</h2>
    <div class="confirm-card">
      <strong>予約内容</strong>
      <ul>
        <li>性別: ${getGenderLabel()}</li>
        <li>年代: ${state.user.ageLabel}</li>
        <li>ご利用: ${state.status || '未選択'}</li>
        <li>症状: ${getSelectedSymptomLabels().join('、')}</li>
        ${courseLines}
        ${optionLines}
        <li>合計時間: ${formatDuration(totalMinutes)}</li>
        <li>合計金額: ${formatPrice(totalPrice)}</li>
      </ul>
    </div>
    <p class="notice">ボタンを押すと予約ページへ進みます。選んだ内容はそのまま引き継がれます。</p>
    <div class="inline-actions">
      <button class="inline-button primary" id="goReserveButton">この内容で予約へ進む ＞</button>
    </div>
    <p class="compact-meta">ボタンで進めない場合は<a href="${handoffUrl}">こちら</a>からお進みください。</p>
  `;

  document.getElementById('goReserveButton').addEventListener('click', () => {
    window.location.href = handoffUrl;
  });
}

// yoyaku2 への引き継ぎURL
// 例: https://selfeelshinjuku.github.io/yoyaku2/?g=男性&st=はじめて&age=35&c=C01:1,C07:0&o=O01,O04
// c のバリアント番号はマスター配列のインデックス（0始まり）
function buildHandoffUrl() {
  const params = new URLSearchParams();
  params.set('g', state.user.gender === 'female' ? '女性' : '男性');
  if (state.status) params.set('st', state.status);
  if (state.user.age) params.set('age', String(state.user.age));
  const courseParam = state.selectedCourses
    .map(course => {
      const masterIndex = course.selectedPricing?.masterIndex;
      const fallbackIndex = (course.pricingOptions || []).findIndex(
        pricing => Number(pricing.durationMinutes) === Number(course.durationMinutes)
      );
      return `${course.id}:${typeof masterIndex === 'number' ? masterIndex : Math.max(fallbackIndex, 0)}`;
    })
    .join(',');
  if (courseParam) params.set('c', courseParam);
  if (state.selectedOptions.length) {
    params.set('o', state.selectedOptions.map(option => option.id).join(','));
  }
  return `${APP_CONFIG.yoyaku2Url}?${params.toString()}`;
}

function createChoiceCard({ title, meta, desc, note = '', badges = [], active = false }) {
  const node = elements.choiceCardTemplate.content.firstElementChild.cloneNode(true);
  node.querySelector('.choice-title').textContent = title;
  node.querySelector('.choice-meta').textContent = meta || '';
  node.querySelector('.choice-desc').textContent = desc || '';
  node.querySelector('.choice-note').textContent = note || '';
  const badgeList = node.querySelector('.badge-list');
  badgeList.innerHTML = '';

  [...badges]
    .sort((a, b) => (BADGE_ORDER[a] || 99) - (BADGE_ORDER[b] || 99))
    .forEach(badge => {
      const span = document.createElement('span');
      span.className = `badge ${badgeClass(badge)}`;
      span.textContent = badge;
      badgeList.appendChild(span);
    });

  node.classList.toggle('active', active);
  return node;
}

// 名前指定の組み合わせNG（ngPairs）と同時NGカテゴリ（ngCategories）の複合判定。
// yoyaku2 の isNgPair と同じ条件で「組み合わせできない」ペアを返す。
function isNgPairBetween(courseA, courseB) {
  if (!courseA || !courseB || courseA.id === courseB.id) return false;
  if (state.data.ngPairKeys.has(ngPairKey(courseA.id, courseB.id))) return true;
  return isNgCategoryPair(courseA, courseB);
}

function isNgWithSelected(courseId) {
  const target = state.data.courses.find(course => course.id === courseId);
  if (!target) return false;
  return state.selectedCourseBases.some(course => isNgPairBetween(course, target));
}

function toggleCourseSelection(course, forceAdd = false) {
  const selectedIds = getSelectedCourseIds();
  const alreadySelected = selectedIds.includes(course.id);

  if (alreadySelected && !forceAdd) {
    removeCourseSelection(course.id);
  } else if (!alreadySelected) {
    if (state.selectedCourseBases.length >= 2) {
      alert('コースは最大2つまで選択できます。');
      return;
    }
    if (isNgWithSelected(course.id)) {
      alert('この2つのコースは組み合わせできません。別のコースをお選びください。');
      return;
    }
    state.selectedCourseBases = [...state.selectedCourseBases, course];
    syncSelectedCourses();
  }

  syncSelectedOptions();
  renderStep();
  updateSummary();
}

function removeCourseSelection(courseId) {
  state.selectedCourseBases = state.selectedCourseBases.filter(course => course.id !== courseId);
  state.selectedCourses = state.selectedCourses.filter(course => course.id !== courseId);
  syncSelectedOptions();
}

function syncSelectedCourses() {
  const currentPricingMap = new Map(
    state.selectedCourses.map(course => [
      course.id,
      course.selectedPricing || { durationMinutes: course.durationMinutes, price: course.price },
    ])
  );

  state.selectedCourses = state.selectedCourseBases.map(course => applyCoursePricing(course, currentPricingMap.get(course.id) || getDefaultPricing(course)));
}

function toggleOptionSelection(option) {
  const exists = state.selectedOptions.some(item => item.id === option.id);
  state.selectedOptions = exists
    ? state.selectedOptions.filter(item => item.id !== option.id)
    : [...state.selectedOptions, option];
}

function syncSelectedOptions() {
  const selectedCourseIds = getSelectedCourseIds();
  state.selectedOptions = state.selectedOptions.filter(option => isOptionCompatible(option, selectedCourseIds));
}

function isOptionCompatible(option, selectedCourseIds) {
  if (!selectedCourseIds.length) return true;
  if (!option.compatibleCourseIds || !option.compatibleCourseIds.length) return true;
  return selectedCourseIds.some(id => option.compatibleCourseIds.includes(id));
}

function setCoursePricing(courseId, pricing) {
  state.selectedCourses = state.selectedCourses.map(course => {
    if (course.id !== courseId) return course;
    const base = state.selectedCourseBases.find(item => item.id === courseId) || course;
    return applyCoursePricing(base, pricing);
  });
}

function getVisibleSymptoms() {
  return state.data.symptoms
    .filter(symptom => symptom.active !== false)
    .filter(symptom => !symptom.genders || !symptom.genders.length || symptom.genders.includes(state.user.gender))
    .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0));
}

function sanitizeSymptomsForGender() {
  const allowedIds = new Set(getVisibleSymptoms().map(symptom => symptom.id));
  state.symptoms = state.symptoms.filter(id => allowedIds.has(id));
}

function getSelectedCourseIds() {
  return state.selectedCourseBases.map(course => course.id);
}

function getSelectedCourseById(courseId) {
  return state.selectedCourses.find(course => course.id === courseId) || null;
}

function isFirstTime() {
  return state.status === 'はじめて';
}

function effectivePrice(price, firstPrice) {
  if (isFirstTime() && Number(firstPrice || 0) > 0) return Number(firstPrice);
  return Number(price || 0);
}

function getSortedPricingOptions(course) {
  const pricingOptions = course.pricingOptions?.length
    ? [...course.pricingOptions]
    : [{ durationMinutes: course.durationMinutes, price: course.price, firstPrice: 0, masterIndex: 0 }];
  return pricingOptions.sort((a, b) => Number(a.durationMinutes) - Number(b.durationMinutes));
}

function getRecommendedPricingIndex(course, pricingOptions) {
  const byMasterIndex = pricingOptions.findIndex(
    pricing => Number(pricing.masterIndex) === Number(course.defaultPricingIndex)
  );
  if (byMasterIndex >= 0) return byMasterIndex;

  if (pricingOptions.length <= 1) return 0;
  if (pricingOptions.length === 2) return 1;
  if (pricingOptions.length === 3) return 1;
  return pricingOptions.length - 2;
}

function getPricingGuide(course, pricingOptions, index) {
  const count = pricingOptions.length;
  const recommendedIndex = getRecommendedPricingIndex(course, pricingOptions);

  if (count === 1) {
    return {
      label: '',
      description: '標準サイズです。',
      recommended: true,
    };
  }

  if (count === 2) {
    if (index === 0) {
      return {
        label: 'ショートサイズ',
        description: '※症状や体格により、省かせていただく部位があります。',
        recommended: false,
      };
    }
    return {
      label: 'おすすめのレギュラーサイズ',
      description: 'バランスよく受けていただきやすい基本プランです。',
      recommended: true,
    };
  }

  if (count === 3) {
    if (index === 0) {
      return {
        label: 'ショートサイズ',
        description: '※症状や体格により、省かせていただく部位があります。',
        recommended: false,
      };
    }
    if (index === recommendedIndex) {
      return {
        label: 'おすすめのレギュラーサイズ',
        description: 'バランスよく受けていただきやすいおすすめの基本プランです。',
        recommended: true,
      };
    }
    return {
      label: 'ロングサイズ',
      description: '※いつもよりお疲れの場合や、ゆっくり過ごされたい場合に。',
      recommended: false,
    };
  }

  if (index === 0) {
    return {
      label: 'ショートサイズ',
      description: '※症状や体格により、省かせていただく部位があります。',
      recommended: false,
    };
  }

  if (index < recommendedIndex) {
    return {
      label: 'スタンダードサイズ',
      description: 'まずは様子を見ながら受けたい方に選ばれやすい長さです。',
      recommended: false,
    };
  }

  if (index === recommendedIndex) {
    return {
      label: 'おすすめのレギュラーサイズ',
      description: 'しっかり整えやすく、標準プランとしておすすめしやすい長さです。',
      recommended: true,
    };
  }

  if (index === pricingOptions.length - 1) {
    return {
      label: 'スーパーロングサイズ',
      description: '※かなりお疲れの場合や、オプションも追加される場合に。',
      recommended: false,
    };
  }

  return {
    label: 'ロングサイズ',
    description: '※いつもよりお疲れの場合や、ゆっくり過ごされたい場合に。',
    recommended: false,
  };
}

function getDefaultPricing(course) {
  const pricingOptions = getSortedPricingOptions(course);
  return pricingOptions[getRecommendedPricingIndex(course, pricingOptions)] || {
    durationMinutes: course.durationMinutes,
    price: course.price,
    firstPrice: 0,
    masterIndex: 0,
  };
}

function applyCoursePricing(course, pricing) {
  if (!course) return null;
  return {
    ...course,
    durationMinutes: Number(pricing?.durationMinutes || course.durationMinutes || 0),
    price: effectivePrice(pricing?.price ?? course.price, pricing?.firstPrice ?? 0),
    selectedPricing: pricing || null,
  };
}

function buildEmpathyMessage() {
  const messageMap = state.data.messages?.messages?.symptomEmpathy || {};
  const empathies = state.symptoms.map(id => messageMap[id]).filter(Boolean);
  if (empathies.length) return empathies[0];
  return state.user.gender === 'female'
    ? '女性向け条件に合わせてご案内します。'
    : '男性向け条件に合わせてご案内します。';
}

function buildCourseReason(course) {
  const strongHit = state.symptoms
    .map(id => ({ id, score: Number(course.symptomWeights?.[id] || 0) }))
    .sort((a, b) => b.score - a.score)[0];
  const symptom = state.data.symptoms.find(item => item.id === strongHit?.id);

  if (course.conciergePitch && strongHit?.score >= 8) {
    return course.conciergePitch;
  }

  if (strongHit?.score > 0 && symptom) {
    return `${symptom.label}を重視しておすすめ順を調整しています。`;
  }

  return course.conciergePitch || '年代・性別・相性を踏まえてご提案しています。';
}

function buildOptionReason(option) {
  // 選択中コースとの対象可否は表示時点で保証済み。ここでは症状との合致理由を優先して出す
  const matchedLabels = state.symptoms
    .map(id => ({ id, score: Number(option.symptomWeights?.[id] || 0) }))
    .filter(entry => entry.score >= 8)
    .sort((a, b) => b.score - a.score)
    .map(entry => getSymptomLabelById(entry.id))
    .slice(0, 2);

  if (matchedLabels.length) {
    return `${matchedLabels.join('・')}に合わせやすいオプションです。`;
  }

  return option._comboReason || option.conciergePitch || option.notes || '';
}

function getCourseMetaText(course) {
  const pricingOptions = course.pricingOptions || [];
  if (!pricingOptions.length) return `${formatDuration(course.durationMinutes)} / ${formatPrice(course.price)}`;
  if (pricingOptions.length === 1) {
    return `${formatDuration(pricingOptions[0].durationMinutes)} / ${formatPrice(effectivePrice(pricingOptions[0].price, pricingOptions[0].firstPrice))}`;
  }
  const sorted = [...pricingOptions].sort((a, b) => a.durationMinutes - b.durationMinutes);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  return `${formatDuration(min.durationMinutes)}〜${formatDuration(max.durationMinutes)} / ${formatPrice(effectivePrice(min.price, min.firstPrice))}〜${formatPrice(effectivePrice(max.price, max.firstPrice))}`;
}

function getOptionMetaText(option) {
  const timeText = Number(option.addedMinutes || 0) > 0
    ? `+${option.addedMinutes}分`
    : Number(option.withinCourseMinutes || 0) > 0
      ? `コース内${option.withinCourseMinutes}分`
      : 'コース時間内対応';
  const price = effectivePrice(option.price, option.firstPrice);
  const firstNote = price !== Number(option.price || 0) ? '（初回価格）' : '';
  return `${timeText} / +${formatPrice(price)}${firstNote}`;
}

const SYMPTOM_NEED_TAGS = {
  stiff_shoulders: ['upper_body', 'muscle'],
  lower_back: ['lower_back', 'muscle'],
  full_body_fatigue: ['full_body', 'recovery'],
  leg_swelling: ['legs', 'circulation'],
  back_tension: ['back', 'muscle'],
  stress_relief: ['mind', 'head_relax'],
  eye_strain: ['head', 'eye_care', 'face'],
  vitality_recovery: ['vitality', 'groin', 'lower_body'],
  rough_skin: ['face', 'skin_texture'],
  refresh: ['mind', 'body_refresh'],
  postpartum_alignment: ['pelvis', 'alignment'],
  beauty_care: ['face', 'antiaging'],
  diet_body: ['slimming', 'metabolism'],
  cold_poor_circulation: ['circulation', 'legs'],
  better_sleep: ['sleep', 'head_relax'],
  hair_removal: ['hair_removal'],
};

const FEATURE_LABELS = {
  head: '頭まわり',
  eye_care: '目の疲れケア',
  face: 'フェイスケア',
  antiaging: 'エイジングケア',
  skin_texture: '肌荒れ・毛穴ケア',
  vitality: '活力ケア',
  groin: '下半身・そけいケア',
  lower_body: '下半身ケア',
  slimming: '引き締めケア',
  circulation: '巡りケア',
  legs: '脚まわりケア',
  alignment: '整体バランスケア',
  sleep: '睡眠サポート',
  mind: '気分転換',
  full_body: '全身ケア',
};

function getCoverageGoalForSymptom(symptomId) {
  if (['vitality_recovery', 'eye_strain', 'rough_skin', 'beauty_care', 'postpartum_alignment', 'hair_removal'].includes(symptomId)) {
    return 10;
  }
  return 8;
}

function getSymptomLabelById(symptomId) {
  return state.data.symptoms.find(symptom => symptom.id === symptomId)?.label || symptomId;
}

function getCourseWeightForSymptom(course, symptomId) {
  return Number(course?.symptomWeights?.[symptomId] || 0);
}

function getItemFeatureTags(item) {
  const tags = new Set();
  const category = item.category || '';
  const bodyParts = item.bodyParts || [];
  const techniques = item.techniques || [];

  if (category === 'body') tags.add('full_body');
  if (category === 'recovery') {
    tags.add('recovery');
    tags.add('head_relax');
  }
  if (category === 'total') {
    tags.add('full_body');
    tags.add('face');
    tags.add('head');
  }
  if (category === 'facial') tags.add('face');
  if (category === 'diet') {
    tags.add('slimming');
    tags.add('metabolism');
  }
  if (category === 'mental') {
    tags.add('mind');
    tags.add('head_relax');
  }

  bodyParts.forEach(part => {
    if (part === '全身') tags.add('full_body');
    if (part === 'ヘッド') tags.add('head');
    if (part === 'フェイス') tags.add('face');
    if (part === '足裏') tags.add('legs');
    if (part === 'そけい') tags.add('groin');
    if (part === '下半身') tags.add('lower_body');
    if (part === '上半身') tags.add('upper_body');
  });

  techniques.forEach(technique => {
    if (technique === '整体') {
      tags.add('alignment');
      tags.add('muscle');
    }
    if (technique === 'オイル') {
      tags.add('circulation');
      tags.add('mind');
    }
    if (technique === '超音波') {
      tags.add('metabolism');
      tags.add('deep_care');
    }
    if (technique === 'リフレク') {
      tags.add('legs');
      tags.add('circulation');
    }
    if (technique === '美顔器') {
      tags.add('antiaging');
      tags.add('face');
    }
    if (technique === 'フェイシャル') {
      tags.add('skin_texture');
      tags.add('face');
    }
    if (technique === '高品質コスメ') {
      tags.add('antiaging');
      tags.add('face');
    }
    if (technique === '痩身') {
      tags.add('slimming');
      tags.add('metabolism');
    }
    if (technique === '脱毛') tags.add('hair_removal');
    if (technique === 'アート' || technique === 'クラフト') tags.add('mind');
    if (technique === 'スクラブ') tags.add('skin_texture');
    if (technique === 'リンパ') tags.add('circulation');
    if (technique === 'ヘッド') {
      tags.add('head');
      tags.add('eye_care');
      tags.add('sleep');
      tags.add('head_relax');
    }
  });

  (FEATURE_EXTRA_TAGS[item.id] || []).forEach(tag => tags.add(tag));

  state.symptoms.forEach(symptomId => {
    const weight = Number(item?.symptomWeights?.[symptomId] || 0);
    if (weight >= 10) {
      (SYMPTOM_NEED_TAGS[symptomId] || []).forEach(tag => tags.add(tag));
    }
  });

  return [...tags];
}

function getFeatureLabelList(tags = []) {
  return tags
    .map(tag => FEATURE_LABELS[tag])
    .filter(Boolean)
    .filter((label, index, array) => array.indexOf(label) === index);
}

function getCourseCoverageMap(courses = state.selectedCourseBases) {
  return new Map(
    state.symptoms.map(symptomId => [
      symptomId,
      courses.reduce((max, course) => Math.max(max, getCourseWeightForSymptom(course, symptomId)), 0),
    ])
  );
}

function getMissingSymptomIds(courses = state.selectedCourseBases) {
  const coverageMap = getCourseCoverageMap(courses);
  return [...state.symptoms].sort((a, b) => {
    const deficitA = getCoverageGoalForSymptom(a) - Number(coverageMap.get(a) || 0);
    const deficitB = getCoverageGoalForSymptom(b) - Number(coverageMap.get(b) || 0);
    return deficitB - deficitA;
  }).filter(symptomId => Number(coverageMap.get(symptomId) || 0) < getCoverageGoalForSymptom(symptomId));
}

function getMissingSymptomLabels(courses = state.selectedCourseBases) {
  return getMissingSymptomIds(courses).map(getSymptomLabelById);
}

function getTopMatchedMissingSymptomIds(item, missingSymptomIds, threshold = 8) {
  return missingSymptomIds.filter(symptomId => Number(item?.symptomWeights?.[symptomId] || 0) >= threshold);
}

function describeFeatureGain(featureTags = []) {
  const labels = getFeatureLabelList(featureTags).slice(0, 2);
  return labels.length ? labels.join('・') : '';
}

function getComplementaryCourseSuggestions(baseCourse, limit = 2) {
  const baseTags = new Set(getItemFeatureTags(baseCourse));
  const missingSymptomIds = getMissingSymptomIds([baseCourse]);
  const rankedCourses = pickRecommendedCourses(state.data.courses, state.user, state.symptoms)
    .filter(course => course.id !== baseCourse.id)
    .filter(course => !isNgPairBetween(baseCourse, course))
    .map(course => {
      const candidateTags = new Set(getItemFeatureTags(course));
      const newTags = [...candidateTags].filter(tag => !baseTags.has(tag));
      const sharedTags = [...candidateTags].filter(tag => baseTags.has(tag));
      const matchedMissingSymptomIds = getTopMatchedMissingSymptomIds(course, missingSymptomIds);
      const missingCoverageScore = missingSymptomIds.reduce((sum, symptomId) => sum + getCourseWeightForSymptom(course, symptomId), 0);
      const overlapPenalty = state.symptoms.reduce((sum, symptomId) => {
        const baseWeight = getCourseWeightForSymptom(baseCourse, symptomId);
        const candidateWeight = getCourseWeightForSymptom(course, symptomId);
        return sum + (baseWeight >= 8 && candidateWeight >= 8 ? candidateWeight : 0);
      }, 0);

      let score = missingCoverageScore * 28 + matchedMissingSymptomIds.length * 80 + newTags.length * 18 - overlapPenalty * 6 - sharedTags.length * 6;

      if (course.category === baseCourse.category) score -= 40;
      if (course.category === 'total') score -= 90;
      if (baseTags.has('full_body') && candidateTags.has('full_body')) score -= 50;
      if (baseTags.has('face') && candidateTags.has('face')) score -= 28;
      if (state.symptoms.includes('vitality_recovery') && candidateTags.has('vitality')) score += 60;
      if (state.symptoms.includes('eye_strain') && (candidateTags.has('eye_care') || candidateTags.has('head') || candidateTags.has('face'))) score += 35;
      if (state.symptoms.includes('rough_skin') && candidateTags.has('skin_texture')) score += 40;
      if (state.symptoms.includes('beauty_care') && candidateTags.has('antiaging')) score += 40;
      if (state.symptoms.includes('diet_body') && candidateTags.has('slimming')) score += 40;

      const matchedLabels = matchedMissingSymptomIds.map(getSymptomLabelById).slice(0, 2);
      const featureGainText = describeFeatureGain(newTags);
      const reason = matchedLabels.length
        ? `${matchedLabels.join('・')}を補いやすい追加候補です。`
        : featureGainText
          ? `${featureGainText}を追加しやすい組み合わせです。`
          : '今のコースで足りない部分を補いやすい追加候補です。';

      return {
        ...course,
        _comboScore: score,
        _comboReason: reason,
      };
    })
    .filter(course => course._comboScore >= 160)
    .sort((a, b) => b._comboScore - a._comboScore);

  return rankedCourses.slice(0, limit);
}

function getReplacementCourseSuggestion(currentCourse) {
  if (state.selectedCourseBases.length !== 1) return null;

  const currentTotal = state.symptoms.reduce((sum, symptomId) => sum + getCourseWeightForSymptom(currentCourse, symptomId), 0);
  const currentMissingCount = getMissingSymptomIds([currentCourse]).length;
  const currentTags = new Set(getItemFeatureTags(currentCourse));

  const candidate = pickRecommendedCourses(state.data.courses, state.user, state.symptoms)
    .filter(course => course.id !== currentCourse.id)
    .map(course => {
      const total = state.symptoms.reduce((sum, symptomId) => sum + getCourseWeightForSymptom(course, symptomId), 0);
      const missingCountAfter = getMissingSymptomIds([course]).length;
      const newTags = getItemFeatureTags(course).filter(tag => !currentTags.has(tag));
      let score = (total - currentTotal) * 24 + (currentMissingCount - missingCountAfter) * 90 + newTags.length * 12 + Number(course.displayPriority || 0);
      if (course.category === 'total') score += 40;
      if (course.category === currentCourse.category) score -= 20;
      return {
        ...course,
        _replacementScore: score,
        _replacementMissingCount: missingCountAfter,
        _replacementNewTags: newTags,
      };
    })
    .filter(course => course._replacementScore >= 180 && course._replacementMissingCount < currentMissingCount)
    .sort((a, b) => b._replacementScore - a._replacementScore)[0];

  if (!candidate) return null;

  const improvedSymptoms = getMissingSymptomIds([currentCourse])
    .filter(symptomId => getCourseWeightForSymptom(candidate, symptomId) >= getCoverageGoalForSymptom(symptomId))
    .map(getSymptomLabelById)
    .slice(0, 2);
  const featureText = describeFeatureGain(candidate._replacementNewTags);

  candidate._replacementReason = improvedSymptoms.length
    ? `選択された${currentCourse.name}よりも、${improvedSymptoms.join('・')}までまとめて見やすいコースです。`
    : featureText
      ? `${featureText}まで含めて、今のお悩みを1つでまとめやすい候補です。`
      : `選択された${currentCourse.name}より、今のお悩み全体をまとめてカバーしやすい候補です。`;

  return candidate;
}

const HEAD_OPTION_ID_LIST = ['O01', 'O04', 'O05', 'O18', 'O19'];
const SIXPAD_OPTION_ID_LIST = ['O02', 'O03', 'O16', 'O17'];

function getComplementaryOptionSuggestions(selectedCourseIds = getSelectedCourseIds(), limit = 3) {
  const selectedCourses = state.selectedCourseBases;
  const selectedTags = new Set(selectedCourses.flatMap(course => getItemFeatureTags(course)));
  const missingSymptomIds = getMissingSymptomIds(selectedCourses);

  return pickRecommendedOptions(state.data.options, state.user, state.symptoms, selectedCourseIds)
    .map(option => {
      const optionTags = getItemFeatureTags(option);
      const newTags = optionTags.filter(tag => !selectedTags.has(tag));
      const matchedMissingSymptomIds = getTopMatchedMissingSymptomIds(option, missingSymptomIds, 10);
      let score = missingSymptomIds.reduce((sum, symptomId) => sum + Number(option?.symptomWeights?.[symptomId] || 0), 0) * 28
        + matchedMissingSymptomIds.length * 90
        + newTags.length * 16
        - optionTags.filter(tag => selectedTags.has(tag)).length * 3;

      if (state.symptoms.includes('vitality_recovery') && option.id === 'O06') score += 80;
      if (state.symptoms.includes('vitality_recovery') && SIXPAD_OPTION_ID_LIST.includes(option.id)) score += 45;
      if (state.symptoms.includes('eye_strain') && HEAD_OPTION_ID_LIST.includes(option.id)) score += 70;
      if ((state.symptoms.includes('rough_skin') || state.symptoms.includes('beauty_care')) && option.id === 'O07') score += 55;
      if ((state.symptoms.includes('leg_swelling') || state.symptoms.includes('cold_poor_circulation')) && ['O20', 'O21'].includes(option.id)) score += 60;

      const matchedLabels = matchedMissingSymptomIds.map(getSymptomLabelById).slice(0, 2);
      const featureText = describeFeatureGain(newTags);
      const reason = matchedLabels.length
        ? `${matchedLabels.join('・')}をオプションで補いやすい提案です。`
        : featureText
          ? `${featureText}を追加しやすいオプションです。`
          : option.conciergePitch || option.notes || '';

      return {
        ...option,
        _comboScore: score,
        _comboReason: reason,
      };
    })
    .filter(option => option._comboScore >= 120)
    .sort((a, b) => b._comboScore - a._comboScore)
    .slice(0, limit);
}

function getOptionSuggestionsForStep(selectedCourseIds = getSelectedCourseIds(), limit = 6) {
  const preferred = getComplementaryOptionSuggestions(selectedCourseIds, limit);
  const ranked = pickRecommendedOptions(state.data.options, state.user, state.symptoms, selectedCourseIds);
  const merged = [];
  const seen = new Set();

  [...preferred, ...ranked].forEach(option => {
    if (seen.has(option.id)) return;
    seen.add(option.id);
    merged.push(option);
  });

  return merged.slice(0, limit);
}

function addCourseFromCombination(courseId) {
  const course = state.data.courses.find(item => item.id === courseId);
  if (!course) return;
  if (state.selectedCourseBases.some(item => item.id === courseId)) {
    goToStep('duration');
    return;
  }
  if (state.selectedCourseBases.length >= 2) {
    alert('コースは最大2つまで選択できます。');
    return;
  }
  if (isNgWithSelected(courseId)) {
    alert('この2つのコースは組み合わせできません。別のコースをお選びください。');
    return;
  }
  state.selectedCourseBases = [...state.selectedCourseBases, course];
  syncSelectedCourses();
  syncSelectedOptions();
  goToStep('duration');
  updateSummary();
}

function replaceSelectedCourse(courseId, goToDuration = false) {
  const course = state.data.courses.find(item => item.id === courseId);
  if (!course) return;
  state.selectedCourseBases = [course];
  syncSelectedCourses();
  syncSelectedOptions();
  if (goToDuration) {
    goToStep('duration');
  } else {
    renderStep();
    updateSummary();
  }
}

function getSelectedSymptomLabels() {
  return state.data.symptoms.filter(symptom => state.symptoms.includes(symptom.id)).map(symptom => symptom.label);
}

function getGenderLabel() {
  return state.user.gender === 'female' ? '女性' : '男性';
}

function getTotalMinutes() {
  return sumBy(state.selectedCourses, 'durationMinutes') + sumBy(state.selectedOptions, 'addedMinutes');
}

function getTotalPrice() {
  return sumBy(state.selectedCourses, 'price')
    + state.selectedOptions.reduce((sum, option) => sum + effectivePrice(option.price, option.firstPrice), 0);
}

function updateSummary() {
  elements.totalDuration.textContent = formatDuration(getTotalMinutes());
  elements.totalPrice.textContent = formatPrice(getTotalPrice());

  const summaryParts = [];
  if (state.selectedCourses.length) {
    summaryParts.push(`コース: ${state.selectedCourses.map(course => course.name).join('、')}`);
  }
  if (state.selectedOptions.length) {
    summaryParts.push(`オプション: ${state.selectedOptions.map(option => option.name).join('、')}`);
  }

  elements.selectionSummary.textContent = summaryParts.join(' / ') || 'コースとオプションがここに表示されます';
}

bindEvents();
renderIntro();
// 読み込みが終わるまでスタートボタンは押せないようにする。
// 成功したら有効化し、失敗したらエラー文を表示したまま無効にしておく
// （データが無いままウィザードへ進むことを防ぐ）。
const startButtonLabel = elements.startButton.textContent;
elements.startButton.disabled = true;
elements.startButton.textContent = '読み込み中…';
const bootstrapPromise = bootstrap()
  .then(() => {
    elements.startButton.disabled = false;
    elements.startButton.textContent = startButtonLabel;
  })
  .catch(error => {
    console.error(error);
    elements.introMessage.innerHTML = '<p>データ読み込みに失敗しました。時間をおいて再度お試しください。</p>';
    elements.startButton.textContent = '読み込みに失敗しました';
  });
