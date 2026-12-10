/* ==========================================================================
   心理學「認知重構」情緒急救箱 - 主程式邏輯 (script.js)
   設計原則：純前端運作、無外部 API 相依、支援離線與 GitHub Pages 部署
   ========================================================================== */

'use strict';

// ==========================================================================
// 1. 內建心理學資料庫與常數設定
// ==========================================================================

/** LocalStorage 儲存鍵名 */
const STORAGE_KEY = 'cbt_first_aid_records_v1';

/** 六種常見認知扭曲 (Cognitive Distortions) 資料庫 */
const DISTORTION_DB = [
  {
    id: 'catastrophizing',
    name: '災難化思考',
    summary: '把最壞的可能性當成必然結果',
    explanation:
      '大腦在焦慮時會啟動「警報過度反應」，把萬分之一的風險直接腦補成百分之百會發生的毀滅性結局，忽略了中間還有許多緩衝與補救空間。',
    counterPrompt: '如果最擔心的事沒有發生，最有可能發生的「中性或普通結果」會是什麼？',
    socraticQuestions: [
      '支持「事情一定會變成最糟狀況」與反對它的客觀證據各是什麼？',
      '就算真的遇到一點小挫折，三個月後的你回頭看，這件事還會像現在一樣可怕嗎？'
    ]
  },
  {
    id: 'all-or-nothing',
    name: '非黑即白',
    summary: '不是滿分就是徹底失敗',
    explanation:
      '這是一種二分法思考，只允許自己「完美」或「零分」，卻看不到光譜中間的 60 分、75 分與「已經盡力但還有調整空間」的進步過程。',
    counterPrompt: '除了「大成功」和「全毀」之外，這件事有沒有「及格就好、有完成就很好」的中間地帶？',
    socraticQuestions: [
      '如果是你最好的朋友做到跟你現在一樣的程度，你會說他「徹底失敗」嗎？你會怎麼安慰他？',
      '在這件讓你覺得不夠完美的事情裡，有沒有哪怕 10% 是你已經做對或努力過的部分？'
    ]
  },
  {
    id: 'overgeneralization',
    name: '過度類化',
    summary: '因為一次挫折就認為永遠不會成功',
    explanation:
      '把單一事件的挫折貼上「我永遠都是這樣」、「我做什麼都會失敗」的永久標籤，將「這一次的表現」誤認為「整個人生的能力」。',
    counterPrompt: '「這一次沒做好」和「我永遠都做不好」之間，是不是被我們悄悄畫上了等號？',
    socraticQuestions: [
      '過去有沒有任何一次，你原本以為自己不行，但最後還是順利度過的經驗？',
      '把「我總是……」改成「這一次因為……，所以我遇到困難」，感覺有什麼不同？'
    ]
  },
  {
    id: 'mind-reading',
    name: '讀心術',
    summary: '沒有證據就認定別人在批評自己',
    explanation:
      '在缺乏明確對話或證據的情況下，直接替別人腦補出「他一定覺得我很笨／很煩」的劇本。事實上，多數人更專注於自己的煩惱，很少像我們想像中那樣放大檢視別人。',
    counterPrompt: '對方沒有說出口的話，真的是針對我嗎？還是他剛好在忙、累了或分心？',
    socraticQuestions: [
      '你真的有看到或聽到確切的證據，證明對方正在批評你嗎？還是這只是你的猜測？',
      '除了「對方討厭我」之外，還有哪 2 種更單純、與你無關的可能性可以解釋他的反應？'
    ]
  },
  {
    id: 'should-statements',
    name: '應該句式',
    summary: '用嚴苛的「我必須／我應該」綁架自己',
    explanation:
      '內心住著一位嚴厲的教官，不斷對自己說「我應該更自律」、「我必須讓所有人滿意」。當現實與理想有落差時，就會立刻產生強烈的罪惡感與自我否定。',
    counterPrompt: '如果把「我必須做到……」換成「我希望可以……，但如果今天做不到也沒關係」，會發生什麼事？',
    socraticQuestions: [
      '這條「我應該……」的標準，是你自己真正認同的，還是從別人的期待借來的？',
      '允許自己今天只發揮 70% 的電量，會不會反而讓你走得更長久？'
    ]
  },
  {
    id: 'emotional-reasoning',
    name: '情緒化推理',
    summary: '因為「感覺」很糟，就認定事實一定很糟',
    explanation:
      '把主觀的情緒誤當成客觀的事實——例如「我覺得自己好沒用，所以我真的是一個沒用的人」。情緒就像天氣，會來也會走，它反映的是疲憊或壓力，不等於真相。',
    counterPrompt: '「感覺很糟糕」代表你現在很需要休息或支持，但這代表「事實真的無可救藥」嗎？',
    socraticQuestions: [
      '如果把情緒像氣象報告一樣說出來（例如：我現在感到很無力），這份感受能當成「客觀事實」嗎？',
      '當你睡飽、吃過一頓溫暖的飯後再來看同一件事，你的判斷會不會稍微溫和一點？'
    ]
  }
];

/** Demo 快捷鍵：大學生常見煩惱範例（含對應的重構替代想法） */
const DEMO_THOUGHTS = [
  {
    thought: '期末專題還有好多功能沒做完，我一定會來不及而被當掉，整個學期都毀了。',
    emotion: '焦慮',
    intensity: 8,
    reframed: '雖然時間很趕，但我可以先列出最核心的三個功能完成並寫好說明；即使不夠完美，也不代表一定會被當掉。',
    finalIntensity: 4
  },
  {
    thought: '剛剛上台報告講錯一句話、還小小卡詞，台下同學跟教授一定覺得我準備很不充分、很笨。',
    emotion: '自我懷疑',
    intensity: 7,
    reframed: '每個人上台都難免緊張卡詞，其他段落我都講得很清楚；聽眾通常只記得整體重點，不會因為一句話就否定我。',
    finalIntensity: 3
  },
  {
    thought: '身邊同學好像都找到實習或確定未來方向了，只有我還在原地踏步，我是不是真的很沒用。',
    emotion: '沮喪',
    intensity: 8,
    reframed: '每個人的步調本來就不同，現在還在摸索不代表沒有價值。我這週可以先更新履歷、找學長姐聊聊，一步一步前進。',
    finalIntensity: 4
  },
  {
    thought: '傳訊息問組員報告進度，他已讀過了三個小時都沒回，他一定是在討厭我或覺得我很煩。',
    emotion: '焦慮',
    intensity: 6,
    reframed: '他可能剛好在打工、上課或還沒整理好進度才沒回，這只是我的猜測，沒有證據代表他在生氣或討厭我。',
    finalIntensity: 2
  },
  {
    thought: '今天又沒有照計畫把書念完，我必須每天都保持高效率才行，這麼懶散的我根本不配休息。',
    emotion: '無力',
    intensity: 7,
    reframed: '人不是機器，專注力有限很正常。今天已經完成了一部分進度，先好好睡一覺充電，明天再調整成更合理的讀書計畫。',
    finalIntensity: 3
  }
];

/** 若使用者自行輸入煩惱時，步驟三可用的通用重構想法範例 */
const FALLBACK_REFRAMES = [
  '這只是一次性的壓力或挫折，不代表我整個人都很糟；我可以先挑出一件最小、做得到的事開始處理。',
  '我現在的焦慮代表我很在意這件事，但「感覺很糟」不等於「事實無可救藥」，給自己一點喘息與修正的空間吧。',
  '如果是好朋友遇到同樣的狀況，我會鼓勵他先肯定自己已經付出的努力，再慢慢找出下一步的解法。'
];

// ==========================================================================
// 2. 全域狀態管理
// ==========================================================================

const wizardState = {
  currentStep: 1,
  thought: '',
  emotion: '焦慮',
  initialIntensity: 7,
  selectedDistortions: [], // 儲存所選認知扭曲的 id
  reframedThought: '',
  finalIntensity: 4,
  savedCurrentSession: false // 避免重複寫入同一筆處方卡
};

let lastDemoIndex = -1; // 避免連續按 Demo 按鈕重複同一句
let lastReframeDemoIndex = -1; // 避免步驟三連續按範例按鈕重複同一句

// 日曆目前檢視的年月
const today = new Date();
const calendarState = {
  year: today.getFullYear(),
  month: today.getMonth() // 0 ~ 11
};

// ==========================================================================
// 3. 工具函式 (日期格式化、XSS 防護、情緒天氣計算)
// ==========================================================================

/** 將 Date 物件轉為 YYYY-MM-DD 格式字串 */
function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** HTML 字元跳脫，確保使用者輸入內容安全渲染 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** 根據重構後的情緒強度，決定代表的情緒天氣圖示與標籤 */
function getWeatherByIntensity(finalIntensity) {
  if (finalIntensity <= 3) {
    return { icon: '☀️', label: '晴朗平靜' };
  }
  if (finalIntensity <= 5) {
    return { icon: '⛅', label: '多雲轉晴' };
  }
  if (finalIntensity <= 7) {
    return { icon: '🌧️', label: '陣雨焦慮' };
  }
  return { icon: '⛈️', label: '雷雨低落' };
}

/** 從 localStorage 讀取所有紀錄 */
function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn('讀取 localStorage 失敗：', err);
    return [];
  }
}

/** 將紀錄陣列寫入 localStorage */
function saveRecords(records) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (err) {
    console.warn('寫入 localStorage 失敗：', err);
  }
}

// ==========================================================================
// 4. 分頁導覽切換 (Tab Navigation)
// ==========================================================================

const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

function switchTab(targetTab) {
  tabButtons.forEach((btn) => {
    const isActive = btn.dataset.tab === targetTab;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });

  tabPanels.forEach((panel) => {
    const isTarget = panel.id === `panel-${targetTab}`;
    panel.classList.toggle('active', isTarget);
    panel.hidden = !isTarget;
  });

  // 切換到情緒天氣日曆時，重新渲染最新資料
  if (targetTab === 'calendar') {
    renderCalendar();
  }
}

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// ==========================================================================
// 5. 模組一：認知扭曲翻譯機 (4-Step Wizard)
// ==========================================================================

const thoughtInput = document.getElementById('negative-thought-input');
const demoThoughtBtn = document.getElementById('demo-thought-btn');
const emotionPills = document.querySelectorAll('.emotion-pill');
const initialSlider = document.getElementById('initial-intensity');
const initialSliderVal = document.getElementById('initial-intensity-value');
const finalSlider = document.getElementById('final-intensity');
const finalSliderVal = document.getElementById('final-intensity-value');
const distortionGrid = document.getElementById('distortion-grid');
const distortionInsight = document.getElementById('distortion-insight');
const socraticBox = document.getElementById('socratic-questions-box');
const reframedInput = document.getElementById('reframed-thought-input');
const demoReframeBtn = document.getElementById('demo-reframe-btn');
const prescriptionPreview = document.getElementById('prescription-preview');

/** 更新步驟進度條與對應頁面顯示 */
function goToStep(stepNum) {
  wizardState.currentStep = stepNum;

  // 更新上方 Stepper 圓圈狀態
  document.querySelectorAll('.step-item').forEach((item) => {
    const itemStep = Number(item.dataset.step);
    item.classList.toggle('active', itemStep === stepNum);
    item.classList.toggle('done', itemStep < stepNum);
  });

  // 切換四個步驟面板
  document.querySelectorAll('.wizard-step').forEach((panel, idx) => {
    panel.classList.toggle('active', idx + 1 === stepNum);
  });

  // 進入特定步驟時觸發對應渲染
  if (stepNum === 3) {
    renderSocraticQuestions();
  } else if (stepNum === 4) {
    finalizeAndRenderPrescription();
  }
}

/** 步驟一：填入大學生常見煩惱範例 */
demoThoughtBtn.addEventListener('click', () => {
  let idx = Math.floor(Math.random() * DEMO_THOUGHTS.length);
  if (idx === lastDemoIndex) {
    idx = (idx + 1) % DEMO_THOUGHTS.length;
  }
  lastDemoIndex = idx;

  const sample = DEMO_THOUGHTS[idx];
  thoughtInput.value = sample.thought;
  wizardState.thought = sample.thought;

  // 同步更新情緒標籤與強度滑桿
  wizardState.emotion = sample.emotion;
  emotionPills.forEach((pill) => {
    pill.classList.toggle('active', pill.dataset.emotion === sample.emotion);
  });

  wizardState.initialIntensity = sample.intensity;
  initialSlider.value = sample.intensity;
  initialSliderVal.textContent = `${sample.intensity} 分`;
  document.getElementById('step1-error').hidden = true;
});

/** 步驟一：情緒標籤選擇 */
emotionPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    emotionPills.forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    wizardState.emotion = pill.dataset.emotion;
  });
});

/** 步驟一與三：強度滑桿即時顯示 */
initialSlider.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  wizardState.initialIntensity = val;
  initialSliderVal.textContent = `${val} 分`;
});

finalSlider.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  wizardState.finalIntensity = val;
  finalSliderVal.textContent = `${val} 分`;
});

/** 步驟三：填入更客觀的重構想法範例（優先配對步驟一的範例情境） */
demoReframeBtn.addEventListener('click', () => {
  const matchedSample = DEMO_THOUGHTS.find(
    (item) => item.thought === wizardState.thought.trim()
  );

  let reframedText = '';
  let suggestedIntensity = 4;

  if (matchedSample && reframedInput.value.trim() !== matchedSample.reframed) {
    reframedText = matchedSample.reframed;
    suggestedIntensity = matchedSample.finalIntensity;
  } else {
    let idx = Math.floor(Math.random() * FALLBACK_REFRAMES.length);
    if (idx === lastReframeDemoIndex) {
      idx = (idx + 1) % FALLBACK_REFRAMES.length;
    }
    lastReframeDemoIndex = idx;
    reframedText = FALLBACK_REFRAMES[idx];
    suggestedIntensity = Math.max(1, Math.min(4, wizardState.initialIntensity - 3));
  }

  reframedInput.value = reframedText;
  wizardState.reframedThought = reframedText;
  wizardState.finalIntensity = suggestedIntensity;
  finalSlider.value = suggestedIntensity;
  finalSliderVal.textContent = `${suggestedIntensity} 分`;
  document.getElementById('step3-error').hidden = true;
});

/** 步驟二：渲染 6 張認知扭曲卡片 */
function renderDistortionCards() {
  distortionGrid.innerHTML = '';

  DISTORTION_DB.forEach((item) => {
    const isSelected = wizardState.selectedDistortions.includes(item.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `distortion-card${isSelected ? ' selected' : ''}`;
    btn.setAttribute('aria-pressed', String(isSelected));
    btn.innerHTML = `
      <div class="distortion-card-top">
        <span class="distortion-title">${escapeHtml(item.name)}</span>
        <span class="distortion-check" aria-hidden="true">✓</span>
      </div>
      <p class="distortion-summary">${escapeHtml(item.summary)}</p>
    `;

    btn.addEventListener('click', () => {
      toggleDistortion(item.id);
    });
    distortionGrid.appendChild(btn);
  });

  renderDistortionInsight();
}

/** 切換選擇某個認知扭曲 */
function toggleDistortion(id) {
  const exists = wizardState.selectedDistortions.includes(id);
  if (exists) {
    wizardState.selectedDistortions = wizardState.selectedDistortions.filter((d) => d !== id);
  } else {
    wizardState.selectedDistortions.push(id);
  }
  document.getElementById('step2-error').hidden = true;
  renderDistortionCards();
}

/** 步驟二下方：顯示選中盲點的白話心理學解析與反問引導 */
function renderDistortionInsight() {
  if (wizardState.selectedDistortions.length === 0) {
    distortionInsight.innerHTML = `
      <div class="insight-placeholder">
        👆 點擊上方任一張卡片，查看心理學白話解析與自我對話引導
      </div>
    `;
    return;
  }

  const selectedItems = DISTORTION_DB.filter((d) =>
    wizardState.selectedDistortions.includes(d.id)
  );

  distortionInsight.innerHTML = selectedItems
    .map(
      (item) => `
      <div class="insight-item">
        <div class="insight-title">💡 ${escapeHtml(item.name)} — 白話解析</div>
        <p class="insight-text">${escapeHtml(item.explanation)}</p>
        <p class="insight-prompt">反問自己：${escapeHtml(item.counterPrompt)}</p>
      </div>
    `
    )
    .join('');
}

/** 步驟三：根據所選盲點動態挑選出 2 個蘇格拉底式提問 */
function renderSocraticQuestions() {
  const selectedItems = DISTORTION_DB.filter((d) =>
    wizardState.selectedDistortions.includes(d.id)
  );

  const questions = [];
  if (selectedItems.length === 1) {
    // 若只選 1 個盲點，直接使用該盲點的 2 個提問
    selectedItems[0].socraticQuestions.forEach((q) => {
      questions.push({ tag: selectedItems[0].name, text: q });
    });
  } else if (selectedItems.length >= 2) {
    // 若複選多個盲點，取前兩個盲點各 1 個核心提問
    questions.push({
      tag: selectedItems[0].name,
      text: selectedItems[0].socraticQuestions[0]
    });
    questions.push({
      tag: selectedItems[1].name,
      text: selectedItems[1].socraticQuestions[1]
    });
  }

  socraticBox.innerHTML = questions
    .map(
      (q, index) => `
      <div class="socratic-card">
        <span class="socratic-tag">提問 ${index + 1} · 針對「${escapeHtml(q.tag)}」</span>
        <p class="socratic-question">${escapeHtml(q.text)}</p>
      </div>
    `
    )
    .join('');
}

/** 生成處方卡 HTML 字串（共用於步驟四預覽與日曆歷史彈窗） */
function buildPrescriptionCardHTML(record) {
  const weather = getWeatherByIntensity(record.finalIntensity);
  const diff = record.initialIntensity - record.finalIntensity;
  let shiftText = '';

  if (diff > 0) {
    shiftText = `情緒強度：${record.initialIntensity} → ${record.finalIntensity} 分（下降 ${diff} 分 ↓）`;
  } else if (diff === 0) {
    shiftText = `情緒強度：維持 ${record.finalIntensity} 分（已成功覺察想法）`;
  } else {
    shiftText = `情緒強度：${record.initialIntensity} → ${record.finalIntensity} 分（誠實面對感受）`;
  }

  const distortionBadges = record.distortions
    .map((name) => `<span class="rx-tag"># ${escapeHtml(name)}</span>`)
    .join('');

  return `
    <div class="rx-header">
      <div class="rx-brand">
        <span>🌿 認知重構處方箋</span>
      </div>
      <div class="rx-meta">
        <span>${escapeHtml(record.date)}</span>
        <span class="rx-weather-pill">${weather.icon} ${weather.label}</span>
      </div>
    </div>

    <div class="rx-compare">
      <div class="rx-box">
        <span class="rx-box-label">原本的自動化負面想法（${escapeHtml(record.emotion)}）</span>
        <p>${escapeHtml(record.thought)}</p>
      </div>
      <div class="rx-box after">
        <span class="rx-box-label">重構後的客觀替代想法</span>
        <p>${escapeHtml(record.reframedThought)}</p>
      </div>
    </div>

    <div class="rx-footer">
      <div class="rx-tags">${distortionBadges}</div>
      <div class="rx-score-shift">${shiftText}</div>
    </div>
  `;
}

/** 步驟四：儲存紀錄至 localStorage 並渲染處方卡 */
function finalizeAndRenderPrescription() {
  const distortionNames = DISTORTION_DB.filter((d) =>
    wizardState.selectedDistortions.includes(d.id)
  ).map((d) => d.name);

  const record = {
    id: `rx-${Date.now()}`,
    date: formatDateKey(new Date()),
    thought: wizardState.thought,
    emotion: wizardState.emotion,
    initialIntensity: wizardState.initialIntensity,
    distortions: distortionNames,
    reframedThought: wizardState.reframedThought,
    finalIntensity: wizardState.finalIntensity
  };

  // 確保同一次練習只儲存一筆
  if (!wizardState.savedCurrentSession) {
    const records = loadRecords();
    records.push(record);
    saveRecords(records);
    wizardState.savedCurrentSession = true;
  }

  prescriptionPreview.innerHTML = buildPrescriptionCardHTML(record);
}

/** 重置整個四步驟精靈，開始新練習 */
function resetWizard() {
  wizardState.thought = '';
  wizardState.emotion = '焦慮';
  wizardState.initialIntensity = 7;
  wizardState.selectedDistortions = [];
  wizardState.reframedThought = '';
  wizardState.finalIntensity = 4;
  wizardState.savedCurrentSession = false;

  thoughtInput.value = '';
  reframedInput.value = '';
  initialSlider.value = 7;
  initialSliderVal.textContent = '7 分';
  finalSlider.value = 4;
  finalSliderVal.textContent = '4 分';

  emotionPills.forEach((pill) => {
    pill.classList.toggle('active', pill.dataset.emotion === '焦慮');
  });

  document.getElementById('step1-error').hidden = true;
  document.getElementById('step2-error').hidden = true;
  document.getElementById('step3-error').hidden = true;

  renderDistortionCards();
  goToStep(1);
}

// 精靈步驟按鈕事件綁定
document.getElementById('to-step-2').addEventListener('click', () => {
  const text = thoughtInput.value.trim();
  if (!text) {
    document.getElementById('step1-error').hidden = false;
    thoughtInput.focus();
    return;
  }
  document.getElementById('step1-error').hidden = true;
  wizardState.thought = text;
  goToStep(2);
});

document.getElementById('back-to-1').addEventListener('click', () => goToStep(1));

document.getElementById('to-step-3').addEventListener('click', () => {
  if (wizardState.selectedDistortions.length === 0) {
    document.getElementById('step2-error').hidden = false;
    return;
  }
  document.getElementById('step2-error').hidden = true;
  goToStep(3);
});

document.getElementById('back-to-2').addEventListener('click', () => goToStep(2));

document.getElementById('to-step-4').addEventListener('click', () => {
  const reframed = reframedInput.value.trim();
  if (!reframed) {
    document.getElementById('step3-error').hidden = false;
    reframedInput.focus();
    return;
  }
  document.getElementById('step3-error').hidden = true;
  wizardState.reframedThought = reframed;
  goToStep(4);
});

document.getElementById('restart-wizard-btn').addEventListener('click', resetWizard);
document.getElementById('go-breath-btn').addEventListener('click', () => switchTab('breath'));
document.getElementById('go-calendar-btn').addEventListener('click', () => switchTab('calendar'));

// 初始化認知扭曲卡片
renderDistortionCards();

// ==========================================================================
// 6. 模組二：4-7-8 呼吸節奏引導器 (CSS 動畫 + Web Audio API 合成泛音)
// ==========================================================================

const BREATH_PHASES = [
  { key: 'inhale', label: '吸氣', duration: 4, freq: 396 }, // 柔和溫潤音高 (G4 附近)
  { key: 'hold', label: '屏息', duration: 7, freq: 432 },   // 穩定療癒音高 (432Hz)
  { key: 'exhale', label: '吐氣', duration: 8, freq: 293.66 } // 低沉放鬆音高 (D4)
];

const breathCircle = document.getElementById('breath-circle');
const breathPhaseText = document.getElementById('breath-phase-text');
const breathTimerText = document.getElementById('breath-timer-text');
const breathCycleText = document.getElementById('breath-cycle-text');
const breathToggleBtn = document.getElementById('breath-toggle-btn');
const breathResetBtn = document.getElementById('breath-reset-btn');
const breathSoundBtn = document.getElementById('breath-sound-btn');
const legendItems = document.querySelectorAll('.legend-item');

const breathState = {
  isRunning: false,
  soundEnabled: true,
  phaseIndex: 0,
  secondsLeft: 4,
  cycleCount: 1,
  intervalId: null,
  audioCtx: null
};

/**
 * 使用 Web Audio API 純程式合成柔和的「頌缽 / 風鈴泛音」
 * 不依賴任何外部音檔，確保 GitHub Pages 離線與跨裝置正常運作
 */
function playSingingBowlTone(baseFreq) {
  if (!breathState.soundEnabled) return;

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!breathState.audioCtx) {
      breathState.audioCtx = new AudioCtx();
    }
    const ctx = breathState.audioCtx;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);

    // 淡入淡出包絡線：溫柔起音、悠長餘韻
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.14, now + 0.08);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    // 基頻正弦波
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc1.connect(masterGain);

    // 二倍頻柔和泛音（營造頌缽空間感）
    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.28, now);
    overtoneGain.connect(masterGain);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(baseFreq * 2.01, now);
    osc2.connect(overtoneGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.5);
    osc2.stop(now + 2.5);
  } catch (err) {
    console.warn('Web Audio API 播放失敗：', err);
  }
}

/** 更新呼吸圓圈視覺與倒數文字 */
function updateBreathUI() {
  const current = BREATH_PHASES[breathState.phaseIndex];

  breathCircle.classList.remove('phase-inhale', 'phase-hold', 'phase-exhale');
  if (breathState.isRunning) {
    breathCircle.classList.add(`phase-${current.key}`);
  }

  breathPhaseText.textContent = breathState.isRunning ? current.label : '已暫停';
  breathTimerText.textContent = breathState.secondsLeft;
  breathCycleText.textContent = `第 ${breathState.cycleCount} 輪循環`;

  legendItems.forEach((item) => {
    item.classList.toggle('active', breathState.isRunning && item.dataset.phase === current.key);
  });
}

/** 啟動或暫停 4-7-8 呼吸循環 */
function toggleBreathing() {
  if (breathState.isRunning) {
    // 暫停
    clearInterval(breathState.intervalId);
    breathState.isRunning = false;
    breathToggleBtn.textContent = '▶ 繼續呼吸練習';
    updateBreathUI();
    return;
  }

  // 開始或繼續
  breathState.isRunning = true;
  breathToggleBtn.textContent = '⏸ 暫停練習';

  const currentPhase = BREATH_PHASES[breathState.phaseIndex];
  if (breathState.secondsLeft === currentPhase.duration) {
    playSingingBowlTone(currentPhase.freq);
  }
  updateBreathUI();

  breathState.intervalId = setInterval(() => {
    breathState.secondsLeft -= 1;

    if (breathState.secondsLeft <= 0) {
      // 進入下一個呼吸階段
      breathState.phaseIndex = (breathState.phaseIndex + 1) % BREATH_PHASES.length;
      if (breathState.phaseIndex === 0) {
        breathState.cycleCount += 1;
      }
      const nextPhase = BREATH_PHASES[breathState.phaseIndex];
      breathState.secondsLeft = nextPhase.duration;
      playSingingBowlTone(nextPhase.freq);
    }

    updateBreathUI();
  }, 1000);
}

/** 重置呼吸引導器至初始狀態 */
function resetBreathing() {
  clearInterval(breathState.intervalId);
  breathState.isRunning = false;
  breathState.phaseIndex = 0;
  breathState.secondsLeft = BREATH_PHASES[0].duration;
  breathState.cycleCount = 1;

  breathCircle.classList.remove('phase-inhale', 'phase-hold', 'phase-exhale');
  breathPhaseText.textContent = '準備好了嗎';
  breathTimerText.textContent = '4-7-8';
  breathCycleText.textContent = '點擊下方開始練習';
  breathToggleBtn.textContent = '▶ 開始呼吸練習';

  legendItems.forEach((item) => item.classList.remove('active'));
}

breathToggleBtn.addEventListener('click', toggleBreathing);
breathResetBtn.addEventListener('click', resetBreathing);

breathSoundBtn.addEventListener('click', () => {
  breathState.soundEnabled = !breathState.soundEnabled;
  breathSoundBtn.setAttribute('aria-pressed', String(breathState.soundEnabled));
  breathSoundBtn.textContent = breathState.soundEnabled ? '🔔 音效：開啟' : '🔕 音效：靜音';
});

// ==========================================================================
// 7. 模組三：情緒天氣日曆 & 歷史回顧彈窗
// ==========================================================================

const calendarGrid = document.getElementById('calendar-grid');
const calendarAnalytics = document.getElementById('calendar-analytics');
const currentMonthLabel = document.getElementById('current-month-label');
const recordModal = document.getElementById('record-modal');
const modalDateTitle = document.getElementById('modal-date-title');
const modalWeatherBadge = document.getElementById('modal-weather-badge');
const modalRecordsList = document.getElementById('modal-records-list');

/** 繪製當月日曆 */
function renderCalendar() {
  const { year, month } = calendarState;
  currentMonthLabel.textContent = `${year} 年 ${month + 1} 月`;

  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0(日)~6(六)
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayKey = formatDateKey(new Date());

  // 將 localStorage 紀錄依日期分組
  const records = loadRecords();
  const recordsByDate = {};
  records.forEach((rec) => {
    if (!recordsByDate[rec.date]) {
      recordsByDate[rec.date] = [];
    }
    recordsByDate[rec.date].push(rec);
  });

  calendarGrid.innerHTML = '';

  // 補齊月初空白格
  for (let i = 0; i < firstDayOfWeek; i += 1) {
    const emptyCell = document.createElement('div');
    emptyCell.className = 'cal-cell empty';
    calendarGrid.appendChild(emptyCell);
  }

  // 渲染每一天
  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayRecords = recordsByDate[dateKey] || [];
    const hasRecord = dayRecords.length > 0;

    const cell = document.createElement(hasRecord ? 'button' : 'div');
    if (hasRecord) {
      cell.type = 'button';
    }
    cell.className = 'cal-cell';
    if (dateKey === todayKey) cell.classList.add('today');
    if (hasRecord) cell.classList.add('has-record');

    let innerHTML = `<span class="cal-day-num">${day}</span>`;
    if (hasRecord) {
      // 以當天最後一筆紀錄作為代表天氣
      const latest = dayRecords[dayRecords.length - 1];
      const weather = getWeatherByIntensity(latest.finalIntensity);
      innerHTML += `
        <span class="cal-weather" title="${weather.label}">${weather.icon}</span>
        <span class="cal-count">${dayRecords.length} 筆處方</span>
      `;
      cell.addEventListener('click', () => openRecordModal(dateKey, dayRecords));
    }

    cell.innerHTML = innerHTML;
    calendarGrid.appendChild(cell);
  }

  // 同步渲染本月情緒統計分析
  renderCalendarAnalytics(records, year, month);
}

/** 計算並渲染指定月份的統計分析（KPI 指標 + 天氣/認知扭曲分佈長條圖） */
function renderCalendarAnalytics(allRecords, year, month) {
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
  const monthRecords = allRecords.filter((rec) => String(rec.date).startsWith(monthPrefix));

  const headerHTML = `
    <div class="analytics-header">
      <h3>📊 ${year} 年 ${month + 1} 月情緒統計分析</h3>
      <span class="analytics-subtitle">共累積 ${allRecords.length} 筆歷史處方紀錄</span>
    </div>
  `;

  if (monthRecords.length === 0) {
    calendarAnalytics.innerHTML = `
      ${headerHTML}
      <div class="analytics-empty">
        本月尚無練習紀錄。完成一次「認知扭曲翻譯機」，或點擊右上角「✨ 載入測試紀錄」即可查看統計圖表。
      </div>
    `;
    return;
  }

  // 1. 計算平均情緒降幅
  const totalDrop = monthRecords.reduce(
    (sum, rec) => sum + (Number(rec.initialIntensity) - Number(rec.finalIntensity)),
    0
  );
  const avgDrop = (totalDrop / monthRecords.length).toFixed(1);
  const dropDisplay = Number(avgDrop) >= 0 ? `下降 ${avgDrop} 分` : `上升 ${Math.abs(Number(avgDrop))} 分`;

  // 2. 統計情緒天氣分佈
  const weatherOrder = ['☀️ 晴朗平靜', '⛅ 多雲轉晴', '🌧️ 陣雨焦慮', '⛈️ 雷雨低落'];
  const weatherCounts = {
    '☀️ 晴朗平靜': 0,
    '⛅ 多雲轉晴': 0,
    '🌧️ 陣雨焦慮': 0,
    '⛈️ 雷雨低落': 0
  };
  monthRecords.forEach((rec) => {
    const w = getWeatherByIntensity(rec.finalIntensity);
    const key = `${w.icon} ${w.label}`;
    weatherCounts[key] = (weatherCounts[key] || 0) + 1;
  });

  const topWeather = Object.entries(weatherCounts).sort((a, b) => b[1] - a[1])[0];

  // 3. 統計認知扭曲盲點出現次數
  const distortionCounts = {};
  monthRecords.forEach((rec) => {
    (rec.distortions || []).forEach((name) => {
      distortionCounts[name] = (distortionCounts[name] || 0) + 1;
    });
  });

  const sortedDistortions = Object.entries(distortionCounts).sort((a, b) => b[1] - a[1]);
  const topDistortion = sortedDistortions[0];

  // 4. 組合天氣長條圖 HTML
  const weatherBarsHTML = weatherOrder
    .map((label) => {
      const count = weatherCounts[label];
      const pct = Math.round((count / monthRecords.length) * 100);
      return `
        <div class="bar-row">
          <div class="bar-meta">
            <span>${label}</span>
            <span class="bar-count">${count} 次 (${pct}%)</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
    })
    .join('');

  // 5. 組合認知扭曲長條圖 HTML（取前 5 名）
  const totalDistortionHits = sortedDistortions.reduce((sum, [, c]) => sum + c, 0) || 1;
  const distortionBarsHTML = sortedDistortions
    .slice(0, 5)
    .map(([name, count]) => {
      const pct = Math.round((count / totalDistortionHits) * 100);
      return `
        <div class="bar-row">
          <div class="bar-meta">
            <span># ${escapeHtml(name)}</span>
            <span class="bar-count">${count} 次 (${pct}%)</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill terracotta" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
    })
    .join('');

  calendarAnalytics.innerHTML = `
    ${headerHTML}
    <div class="stats-kpi-grid">
      <div class="kpi-card">
        <span class="kpi-label">本月練習次數</span>
        <span class="kpi-value">${monthRecords.length} 筆</span>
        <span class="kpi-sub">持續自我覺察中</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">平均情緒強度變化</span>
        <span class="kpi-value">${dropDisplay}</span>
        <span class="kpi-sub">重構前後平均差值</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">最常出現天氣</span>
        <span class="kpi-value">${topWeather[0]}</span>
        <span class="kpi-sub">佔本月 ${Math.round((topWeather[1] / monthRecords.length) * 100)}%</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">高頻思考盲點</span>
        <span class="kpi-value accent">${topDistortion ? escapeHtml(topDistortion[0]) : '--'}</span>
        <span class="kpi-sub">${topDistortion ? `共出現 ${topDistortion[1]} 次` : '尚無資料'}</span>
      </div>
    </div>

    <div class="analytics-charts-grid">
      <div class="chart-panel">
        <h4 class="chart-panel-title">🌤️ 本月情緒天氣分佈</h4>
        <div class="bar-list">${weatherBarsHTML}</div>
      </div>
      <div class="chart-panel">
        <h4 class="chart-panel-title">🧠 常見認知扭曲比例</h4>
        <div class="bar-list">${distortionBarsHTML}</div>
      </div>
    </div>
  `;
}

/** 開啟指定日期的歷史處方卡彈窗 */
function openRecordModal(dateKey, dayRecords) {
  const latest = dayRecords[dayRecords.length - 1];
  const weather = getWeatherByIntensity(latest.finalIntensity);

  modalWeatherBadge.textContent = `${weather.icon} ${weather.label}`;
  modalDateTitle.textContent = `${dateKey} 的情緒處方紀錄（共 ${dayRecords.length} 筆）`;

  modalRecordsList.innerHTML = dayRecords
    .map(
      (rec) => `
      <article class="prescription-card">
        ${buildPrescriptionCardHTML(rec)}
      </article>
    `
    )
    .join('');

  recordModal.hidden = false;
}

/** 關閉彈窗 */
function closeRecordModal() {
  recordModal.hidden = true;
}

document.getElementById('modal-close-btn').addEventListener('click', closeRecordModal);
recordModal.addEventListener('click', (e) => {
  if (e.target === recordModal) {
    closeRecordModal();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !recordModal.hidden) {
    closeRecordModal();
  }
});

// 上個月 / 下個月切換
document.getElementById('prev-month-btn').addEventListener('click', () => {
  calendarState.month -= 1;
  if (calendarState.month < 0) {
    calendarState.month = 11;
    calendarState.year -= 1;
  }
  renderCalendar();
});

document.getElementById('next-month-btn').addEventListener('click', () => {
  calendarState.month += 1;
  if (calendarState.month > 11) {
    calendarState.month = 0;
    calendarState.year += 1;
  }
  renderCalendar();
});

/** Demo 輔助：一鍵載入 5 筆不同天氣的過去練習紀錄 */
document.getElementById('load-demo-records-btn').addEventListener('click', () => {
  const now = new Date();
  const baseYear = now.getFullYear();
  const baseMonth = now.getMonth();

  // 確保日曆切回當月以利展示
  calendarState.year = baseYear;
  calendarState.month = baseMonth;

  const makePastDate = (daysAgo) => {
    const d = new Date(baseYear, baseMonth, Math.max(1, now.getDate() - daysAgo));
    return formatDateKey(d);
  };

  const demoData = [
    {
      id: 'demo-1',
      date: makePastDate(8),
      thought: '期中考成績退步了一點，我是不是根本不適合念這個科系。',
      emotion: '沮喪',
      initialIntensity: 8,
      distortions: ['過度類化', '非黑即白'],
      reframedThought: '一次考試只代表某個章節還不熟，我已經找出錯題方向，下週找助教討論就能補起來。',
      finalIntensity: 3 // ☀️ 晴朗平靜
    },
    {
      id: 'demo-2',
      date: makePastDate(6),
      thought: '分組討論時我提出的點子沒人接話，大家一定覺得我很沒料。',
      emotion: '自我懷疑',
      initialIntensity: 7,
      distortions: ['讀心術'],
      reframedThought: '當時大家可能都在低頭看資料或思考其他方案，不代表他們否定我的人格或能力。',
      finalIntensity: 4 // ⛅ 多雲轉晴
    },
    {
      id: 'demo-3',
      date: makePastDate(4),
      thought: '下週有三個報告跟打工排班擠在一起，我一定會崩潰且全部搞砸。',
      emotion: '焦慮',
      initialIntensity: 9,
      distortions: ['災難化思考'],
      reframedThought: '先把這三件事拆成每天 40 分鐘的小任務，必要時也能跟組員溝通微調分工。',
      finalIntensity: 6 // 🌧️ 陣雨焦慮
    },
    {
      id: 'demo-4',
      date: makePastDate(2),
      thought: '今天明明很累卻還在滑手機，我應該隨時都保持自律才對，真是太糟糕了。',
      emotion: '無力',
      initialIntensity: 9,
      distortions: ['應該句式', '情緒化推理'],
      reframedThought: '累的時候大腦本來就需要低耗能的休息，今天先早點睡，明天精神好再重新開始。',
      finalIntensity: 8 // ⛈️ 雷雨低落
    },
    {
      id: 'demo-5',
      date: makePastDate(1),
      thought: '明天要上台簡報，萬一忘詞怎麼辦？一定會很尷尬。',
      emotion: '焦慮',
      initialIntensity: 7,
      distortions: ['災難化思考', '非黑即白'],
      reframedThought: '就算真的忘詞，看一眼手卡並深呼吸繼續講就好，聽眾其實比我想像中更友善。',
      finalIntensity: 2 // ☀️ 晴朗平靜
    }
  ];

  // 保留使用者自己新增的紀錄，並避免重複塞入同一批 demo-id
  const existing = loadRecords().filter((r) => !String(r.id).startsWith('demo-'));
  saveRecords([...existing, ...demoData]);
  renderCalendar();
});

/** Demo 輔助：清空所有紀錄 */
document.getElementById('clear-records-btn').addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  wizardState.savedCurrentSession = false;
  renderCalendar();
});

// 初次載入時渲染日曆資料
renderCalendar();
