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
const QUOTES_JAR_KEY = 'cbt_quotes_jar_v1';
const MICRO_ACTIONS_KEY = 'cbt_micro_actions_v1';

/** 認知扭曲關鍵字自動預判規則（純前端中文比對） */
const DISTORTION_KEYWORDS = {
  catastrophizing: ['完蛋', '毀了', '一定會', '最壞', '來不及', '死定了', '被當', '崩潰', '搞砸'],
  'all-or-nothing': ['完全', '徹底', '失敗', '零分', '毫無價值', '全毀', '沒用', /不是.+就是/],
  overgeneralization: ['每次都', '永遠', '總是', '從來沒有', '大家都不', '每次', '都這樣'],
  'mind-reading': ['他一定覺得', '大家都在看', '討厭我', '嘲笑', '看不起', '覺得我很', '一定覺得'],
  'should-statements': ['應該', '必須', '一定得', '不能', '不該', '沒資格', '不配'],
  'emotional-reasoning': ['感覺很糟', '覺得自己沒用', '好慌', '心裡覺得就是', '好無力', '覺得自己很']
};

/** 行為活化：微行動急救轉盤任務庫（9 個 5 分鐘內可完成的小行動） */
const MICRO_ACTIONS = [
  { short: '喝杯溫水', title: '喝一杯溫水', desc: '慢慢喝完這杯水，感受水流過喉嚨的溫暖與平靜。', color: '#E8F0EB' },
  { short: '伸展肩頸', title: '伸展肩頸 30 秒', desc: '把雙肩輕輕往上提、停留 3 秒再放鬆垂下，重複 5 次。', color: '#FAF8F5' },
  { short: '窗邊呼吸', title: '到窗邊看遠方深呼吸', desc: '將視線移開螢幕，看看遠處的樹葉或天空，深呼吸 5 次。', color: '#F9EDE8' },
  { short: '整理角落', title: '整理桌面一個小角落', desc: '不用整理整張桌子，只清出巴掌大的整齊空間就好。', color: '#DCE8E0' },
  { short: '溫水洗臉', title: '洗把臉感受水溫', desc: '去洗手間用清水拍拍臉龐，感受水流帶走緊繃感。', color: '#F3EFE9' },
  { short: '傳個貼圖', title: '傳一則簡單問候給朋友', desc: '傳個早安貼圖或一句「最近還好嗎」給信任的人，不用長聊。', color: '#F5E2D8' },
  { short: '起身拉筋', title: '站起來原地踏步 1 分鐘', desc: '離開椅子動一動腳踝與手臂，讓血液重新流動。', color: '#E8F0EB' },
  { short: '傾聽三聲', title: '專心聽周圍的 3 種聲音', desc: '閉上眼睛 30 秒，辨識冷氣聲、風聲或遠處車聲，回到當下。', color: '#FAF8F5' },
  { short: '記下小事', title: '寫下一件今天做完的小事', desc: '哪怕只是「準時起床」或「吃了一頓飯」，都值得被看見。', color: '#F9EDE8' }
];

/** 清醒金句罐：尚未收藏時的 6 句溫柔預設 CBT 金句 */
const DEFAULT_CBT_QUOTES = [
  '情緒就像天氣，會來也會走；感到烏雲密布不代表你的人生正在下雨。',
  '「還沒有做到 100 分」和「我是一個失敗者」之間，其實隔著好幾個光年的距離。',
  '大腦在疲憊時容易把風險放大成必然，先讓身體喝口水、喘口氣再做判斷。',
  '你不需要在今天就把所有煩惱一次解決，只要挑出最小、做得到的那一步就好。',
  '如果最好的朋友遇到一樣的事，你會溫柔地抱抱他；請也把這份溫柔留給自己。',
  '想法只是大腦提出的一個假設，不是法院判決；你有權利隨時用新的證據更新它。'
];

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
  suggestedDistortions: [], // 關鍵字自動預判的認知扭曲 id
  selectedDistortions: [],  // 儲存所選認知扭曲的 id
  reframedThought: '',
  finalIntensity: 4,
  savedCurrentSession: false, // 避免重複寫入同一筆處方卡
  lastSavedRecord: null       // 保留本次生成的處方卡物件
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
  if (stepNum === 2) {
    wizardState.suggestedDistortions = detectSuggestedDistortions(wizardState.thought);
    renderDistortionCards();
  } else if (stepNum === 3) {
    renderSocraticQuestions();
  } else if (stepNum === 4) {
    finalizeAndRenderPrescription();
  }
}

/** 根據步驟一輸入的自動化想法，比對關鍵字預判可能符合的認知扭曲 */
function detectSuggestedDistortions(thoughtText) {
  const text = String(thoughtText || '').trim();
  if (!text) return [];

  const matched = [];
  Object.entries(DISTORTION_KEYWORDS).forEach(([id, patterns]) => {
    const hit = patterns.some((pattern) => {
      if (pattern instanceof RegExp) {
        return pattern.test(text);
      }
      return text.includes(pattern);
    });
    if (hit) matched.push(id);
  });
  return matched;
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

/** 步驟二：渲染 6 張認知扭曲卡片（含關鍵字自動預判提示標籤） */
function renderDistortionCards() {
  distortionGrid.innerHTML = '';

  DISTORTION_DB.forEach((item) => {
    const isSelected = wizardState.selectedDistortions.includes(item.id);
    const isSuggested = wizardState.suggestedDistortions.includes(item.id);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `distortion-card${isSelected ? ' selected' : ''}${isSuggested ? ' suggested' : ''}`;
    btn.setAttribute('aria-pressed', String(isSelected));
    btn.innerHTML = `
      <div class="distortion-card-top">
        <span class="distortion-title">${escapeHtml(item.name)}</span>
        <div class="distortion-card-right">
          ${isSuggested ? '<span class="distortion-hint-badge">✨ 系統猜你可能有這項</span>' : ''}
          <span class="distortion-check" aria-hidden="true">✓</span>
        </div>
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

  const isFav = isQuoteInJar(record.id);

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

    <div class="rx-actions">
      <button
        type="button"
        class="btn btn-sm btn-fav${isFav ? ' active' : ''}"
        data-action="toggle-jar"
        data-id="${escapeHtml(record.id)}"
      >
        ${isFav ? '★ 已收藏至金句罐' : '⭐ 收藏到清醒金句罐'}
      </button>
      <button
        type="button"
        class="btn btn-sm btn-outline"
        data-action="export-card"
        data-id="${escapeHtml(record.id)}"
      >
        📸 存成療癒小卡
      </button>
    </div>
  `;
}

/** 步驟四：儲存紀錄至 localStorage 並渲染處方卡 */
function finalizeAndRenderPrescription() {
  if (!wizardState.savedCurrentSession || !wizardState.lastSavedRecord) {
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

    const records = loadRecords();
    records.push(record);
    saveRecords(records);
    wizardState.savedCurrentSession = true;
    wizardState.lastSavedRecord = record;
  }

  prescriptionPreview.innerHTML = buildPrescriptionCardHTML(wizardState.lastSavedRecord);
}

/** 重置整個四步驟精靈，開始新練習 */
function resetWizard() {
  wizardState.thought = '';
  wizardState.emotion = '焦慮';
  wizardState.initialIntensity = 7;
  wizardState.suggestedDistortions = [];
  wizardState.selectedDistortions = [];
  wizardState.reframedThought = '';
  wizardState.finalIntensity = 4;
  wizardState.savedCurrentSession = false;
  wizardState.lastSavedRecord = null;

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
  wizardState.lastSavedRecord = null;
  renderCalendar();
});

// 初次載入時渲染日曆資料
renderCalendar();

// ==========================================================================
// 8. 模組四：清醒金句罐 (收藏替代想法 & 隨機抽卡)
// ==========================================================================

const jarCountPill = document.getElementById('jar-count-pill');
const jarQuoteBox = document.getElementById('jar-quote-box');
const drawJarBtn = document.getElementById('draw-jar-btn');

/** 讀取金句罐收藏清單 */
function loadJarQuotes() {
  try {
    const raw = localStorage.getItem(QUOTES_JAR_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn('讀取金句罐失敗：', err);
    return [];
  }
}

/** 寫入金句罐收藏清單 */
function saveJarQuotes(quotes) {
  try {
    localStorage.setItem(QUOTES_JAR_KEY, JSON.stringify(quotes));
  } catch (err) {
    console.warn('寫入金句罐失敗：', err);
  }
}

/** 檢查某筆處方卡是否已收藏 */
function isQuoteInJar(recordId) {
  return loadJarQuotes().some((q) => q.id === recordId);
}

/** 更新金句罐收藏數量顯示 */
function updateJarCountUI() {
  const count = loadJarQuotes().length;
  jarCountPill.textContent = `⭐ 已收藏 ${count} 句`;
}

/** 依 recordId 尋找處方卡資料（涵蓋 localStorage 與本次練習） */
function findRecordById(recordId) {
  const records = loadRecords();
  const found = records.find((r) => r.id === recordId);
  if (found) return found;
  if (wizardState.lastSavedRecord && wizardState.lastSavedRecord.id === recordId) {
    return wizardState.lastSavedRecord;
  }
  return null;
}

/** 切換收藏／取消收藏至清醒金句罐 */
function toggleQuoteInJar(recordId, buttonEl) {
  const quotes = loadJarQuotes();
  const existsIdx = quotes.findIndex((q) => q.id === recordId);

  if (existsIdx >= 0) {
    quotes.splice(existsIdx, 1);
    saveJarQuotes(quotes);
    if (buttonEl) {
      buttonEl.classList.remove('active');
      buttonEl.textContent = '⭐ 收藏到清醒金句罐';
    }
  } else {
    const record = findRecordById(recordId);
    if (!record) return;
    quotes.push({
      id: record.id,
      date: record.date,
      emotion: record.emotion,
      reframedThought: record.reframedThought,
      initialIntensity: record.initialIntensity,
      finalIntensity: record.finalIntensity
    });
    saveJarQuotes(quotes);
    if (buttonEl) {
      buttonEl.classList.add('active');
      buttonEl.textContent = '★ 已收藏至金句罐';
    }
  }

  updateJarCountUI();
}

/** 抽取一張清醒金句 */
function drawRandomJarQuote() {
  const savedQuotes = loadJarQuotes();

  // 重新觸發彈跳動畫
  jarQuoteBox.classList.remove('pop');
  void jarQuoteBox.offsetWidth;
  jarQuoteBox.classList.add('pop');

  if (savedQuotes.length > 0) {
    const picked = savedQuotes[Math.floor(Math.random() * savedQuotes.length)];
    const diff = picked.initialIntensity - picked.finalIntensity;
    const diffInfo =
      diff > 0
        ? `當時情緒從 ${picked.initialIntensity} 分降至 ${picked.finalIntensity} 分`
        : `當時情緒強度 ${picked.finalIntensity} 分`;

    jarQuoteBox.innerHTML = `
      <span class="jar-quote-source">🌿 過去清醒的自己寫給現在的話</span>
      <p class="jar-quote-text">「${escapeHtml(picked.reframedThought)}」</p>
      <div class="jar-quote-meta">收藏於 ${escapeHtml(picked.date)} · 面對「${escapeHtml(picked.emotion)}」時寫下（${diffInfo}）</div>
    `;
  } else {
    const fallback = DEFAULT_CBT_QUOTES[Math.floor(Math.random() * DEFAULT_CBT_QUOTES.length)];
    jarQuoteBox.innerHTML = `
      <span class="jar-quote-source default-tip">💡 溫柔預設金句（尚未收藏個人金句）</span>
      <p class="jar-quote-text">「${escapeHtml(fallback)}」</p>
      <div class="jar-quote-meta">完成上方「認知扭曲翻譯機」後，點擊處方箋上的「⭐ 收藏到清醒金句罐」，就能把自己的話放進罐子裡喔！</div>
    `;
  }
}

drawJarBtn.addEventListener('click', drawRandomJarQuote);

/** 處方箋按鈕事件委派（同時支援步驟四預覽與日曆回顧彈窗） */
function handlePrescriptionActionClick(event) {
  const btn = event.target.closest('button[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;
  const recordId = btn.dataset.id;

  if (action === 'toggle-jar') {
    toggleQuoteInJar(recordId, btn);
  } else if (action === 'export-card') {
    const record = findRecordById(recordId);
    if (record) {
      exportPrescriptionAsImage(record);
    }
  }
}

prescriptionPreview.addEventListener('click', handlePrescriptionActionClick);
modalRecordsList.addEventListener('click', handlePrescriptionActionClick);

updateJarCountUI();

// ==========================================================================
// 9. 模組五：處方箋存成療癒小卡 (HTML5 Canvas 匯出高解析度 PNG)
// ==========================================================================

/** Canvas 圓角矩形輔助函式 */
function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/** 中文自動換行函式：依像素寬度拆行並保留換行符號 */
function wrapTextLines(ctx, text, maxWidth) {
  const paragraphs = String(text || '').split(/\r?\n/);
  const lines = [];

  paragraphs.forEach((para) => {
    if (!para) {
      lines.push('');
      return;
    }
    let currentLine = '';
    for (let i = 0; i < para.length; i += 1) {
      const char = para[i];
      const testLine = currentLine + char;
      if (ctx.measureText(testLine).width > maxWidth && currentLine.length > 0) {
        lines.push(currentLine);
        currentLine = char;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
  });

  return lines;
}

/** 將認知重構處方箋繪製成 1080×1350 高解析度 PNG 圖卡並下載 */
function exportPrescriptionAsImage(record) {
  const canvas = document.createElement('canvas');
  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const fontFamily = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
  const weather = getWeatherByIntensity(record.finalIntensity);
  const diff = record.initialIntensity - record.finalIntensity;
  const shiftText =
    diff > 0
      ? `情緒強度：${record.initialIntensity} → ${record.finalIntensity} 分（下降 ${diff} 分 ↓）`
      : `情緒強度：${record.initialIntensity} → ${record.finalIntensity} 分`;

  // 1. 米白暖燕麥背景與柔和植物光暈
  ctx.fillStyle = '#FAF8F5';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(107, 142, 120, 0.09)';
  ctx.beginPath();
  ctx.arc(160, 180, 240, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(217, 138, 108, 0.09)';
  ctx.beginPath();
  ctx.arc(920, 1170, 260, 0, Math.PI * 2);
  ctx.fill();

  // 2. 主卡片外框
  const cardX = 64;
  const cardY = 64;
  const cardW = W - 128;
  const cardH = H - 128;

  ctx.save();
  ctx.shadowColor = 'rgba(58, 58, 58, 0.08)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#6B8E78';
  ctx.stroke();

  // 3. 頂部標題與日期天氣
  const innerX = cardX + 56;
  const innerW = cardW - 112;
  let cursorY = cardY + 78;

  ctx.fillStyle = '#567662';
  ctx.font = `700 36px ${fontFamily}`;
  ctx.fillText('🌿 情緒急救箱・認知重構處方箋', innerX, cursorY);

  cursorY += 48;
  ctx.fillStyle = '#6E6A66';
  ctx.font = `500 26px ${fontFamily}`;
  ctx.fillText(`${record.date}   |   ${weather.icon} ${weather.label}`, innerX, cursorY);

  cursorY += 34;
  ctx.save();
  ctx.setLineDash([10, 10]);
  ctx.strokeStyle = '#E6E0D8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(innerX, cursorY);
  ctx.lineTo(innerX + innerW, cursorY);
  ctx.stroke();
  ctx.restore();

  cursorY += 44;

  // 4. 動態計算前後兩個文字框的字級與高度，避免長文超出邊界
  const maxContentBottom = cardY + cardH - 220;
  const availableForBoxes = maxContentBottom - cursorY - 28;
  let bodyFontSize = 30;
  let lineHeight = 46;
  let thoughtLines = [];
  let reframedLines = [];
  let box1H = 0;
  let box2H = 0;

  while (bodyFontSize >= 22) {
    lineHeight = Math.round(bodyFontSize * 1.52);
    ctx.font = `500 ${bodyFontSize}px ${fontFamily}`;
    thoughtLines = wrapTextLines(ctx, record.thought, innerW - 64);
    reframedLines = wrapTextLines(ctx, record.reframedThought, innerW - 64);

    box1H = 88 + thoughtLines.length * lineHeight + 28;
    box2H = 88 + reframedLines.length * lineHeight + 28;

    if (box1H + box2H <= availableForBoxes) {
      break;
    }
    bodyFontSize -= 2;
  }

  // 繪製文字方塊 1：自動化負面想法
  drawRoundedRect(ctx, innerX, cursorY, innerW, box1H, 24);
  ctx.fillStyle = '#FAF8F5';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#E6E0D8';
  ctx.stroke();

  ctx.fillStyle = '#6E6A66';
  ctx.font = `700 24px ${fontFamily}`;
  ctx.fillText(`原本的自動化負面想法（${record.emotion}）`, innerX + 32, cursorY + 48);

  ctx.fillStyle = '#3A3A3A';
  ctx.font = `500 ${bodyFontSize}px ${fontFamily}`;
  thoughtLines.forEach((line, idx) => {
    ctx.fillText(line, innerX + 32, cursorY + 94 + idx * lineHeight);
  });

  cursorY += box1H + 28;

  // 繪製文字方塊 2：重構後替代想法
  drawRoundedRect(ctx, innerX, cursorY, innerW, box2H, 24);
  ctx.fillStyle = '#F2F7F4';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#6B8E78';
  ctx.stroke();

  ctx.fillStyle = '#567662';
  ctx.font = `700 24px ${fontFamily}`;
  ctx.fillText('重構後的客觀替代想法', innerX + 32, cursorY + 48);

  ctx.fillStyle = '#3A3A3A';
  ctx.font = `600 ${bodyFontSize}px ${fontFamily}`;
  reframedLines.forEach((line, idx) => {
    ctx.fillText(line, innerX + 32, cursorY + 94 + idx * lineHeight);
  });

  // 5. 底部認知扭曲 #標籤 與情緒強度對比
  const footerTop = cardY + cardH - 180;
  ctx.font = `600 24px ${fontFamily}`;
  let tagX = innerX;
  let tagY = footerTop;

  (record.distortions || []).forEach((tagName) => {
    const label = `# ${tagName}`;
    const pillW = ctx.measureText(label).width + 36;
    if (tagX + pillW > innerX + innerW) {
      tagX = innerX;
      tagY += 48;
    }
    drawRoundedRect(ctx, tagX, tagY - 30, pillW, 42, 21);
    ctx.fillStyle = '#F9EDE8';
    ctx.fill();
    ctx.fillStyle = '#C27456';
    ctx.fillText(label, tagX + 18, tagY);
    tagX += pillW + 12;
  });

  // 情緒分數變化膠囊
  const shiftY = cardY + cardH - 82;
  ctx.font = `700 28px ${fontFamily}`;
  const shiftW = ctx.measureText(shiftText).width + 44;
  drawRoundedRect(ctx, innerX, shiftY - 36, shiftW, 52, 26);
  ctx.fillStyle = '#E8F0EB';
  ctx.fill();
  ctx.fillStyle = '#567662';
  ctx.fillText(shiftText, innerX + 22, shiftY);

  // 右下角品牌浮水印
  ctx.fillStyle = '#6E6A66';
  ctx.font = `500 20px ${fontFamily}`;
  const watermark = 'CBT First-Aid Kit';
  const wmW = ctx.measureText(watermark).width;
  ctx.fillText(watermark, innerX + innerW - wmW, shiftY);

  // 6. 觸發 PNG 下載
  const link = document.createElement('a');
  link.download = `情緒處方箋_${record.date}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

// ==========================================================================
// 10. 模組六：微行動急救轉盤 (行為活化 + 3 分鐘計時 + 今日完成次數)
// ==========================================================================

const microWheelSvg = document.getElementById('micro-wheel-svg');
const spinWheelBtn = document.getElementById('spin-wheel-btn');
const microTodayCountEl = document.getElementById('micro-today-count');
const microEmptyState = document.getElementById('micro-empty-state');
const microActiveTask = document.getElementById('micro-active-task');
const microTaskTitle = document.getElementById('micro-task-title');
const microTaskDesc = document.getElementById('micro-task-desc');
const microTimerDisplay = document.getElementById('micro-timer-display');
const microTimerBtn = document.getElementById('micro-timer-btn');
const microCompleteBtn = document.getElementById('micro-complete-btn');
const microFeedback = document.getElementById('micro-feedback');

const microState = {
  isSpinning: false,
  currentRotation: 0,
  selectedAction: null,
  timerSecondsLeft: 180,
  timerRunning: false,
  timerIntervalId: null
};

/** 讀取今日微行動完成次數 */
function loadTodayMicroCount() {
  const todayKey = formatDateKey(new Date());
  try {
    const raw = localStorage.getItem(MICRO_ACTIONS_KEY);
    if (!raw) return 0;
    const data = JSON.parse(raw);
    return data && data.date === todayKey ? Number(data.count) || 0 : 0;
  } catch (err) {
    console.warn('讀取微行動紀錄失敗：', err);
    return 0;
  }
}

/** 累加並儲存今日微行動完成次數 */
function incrementTodayMicroCount() {
  const todayKey = formatDateKey(new Date());
  const nextCount = loadTodayMicroCount() + 1;
  try {
    localStorage.setItem(
      MICRO_ACTIONS_KEY,
      JSON.stringify({ date: todayKey, count: nextCount })
    );
  } catch (err) {
    console.warn('寫入微行動紀錄失敗：', err);
  }
  updateMicroCountUI();
  return nextCount;
}

function updateMicroCountUI() {
  const count = loadTodayMicroCount();
  microTodayCountEl.textContent = `🌱 今日已完成 ${count} 個微行動`;
}

/** 繪製 9 等分 SVG 植物療癒轉盤 */
function renderMicroWheelSVG() {
  const total = MICRO_ACTIONS.length;
  const cx = 160;
  const cy = 160;
  const r = 156;
  const sliceDeg = 360 / total;
  let svgParts = '';

  MICRO_ACTIONS.forEach((action, idx) => {
    const startAngle = (idx * sliceDeg - 90) * (Math.PI / 180);
    const endAngle = ((idx + 1) * sliceDeg - 90) * (Math.PI / 180);
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);

    const midDeg = idx * sliceDeg + sliceDeg / 2 - 90;
    const midRad = midDeg * (Math.PI / 180);
    const textX = cx + 98 * Math.cos(midRad);
    const textY = cy + 98 * Math.sin(midRad);

    svgParts += `
      <path
        d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z"
        fill="${action.color}"
        stroke="#D8D1C7"
        stroke-width="1.2"
      />
      <text
        x="${textX.toFixed(2)}"
        y="${textY.toFixed(2)}"
        fill="#3A3A3A"
        font-size="11.5"
        font-weight="700"
        text-anchor="middle"
        dominant-baseline="middle"
        transform="rotate(${(midDeg + 90).toFixed(2)} ${textX.toFixed(2)} ${textY.toFixed(2)})"
      >${escapeHtml(action.short)}</text>
    `;
  });

  microWheelSvg.innerHTML = svgParts;
}

/** 重置 3 分鐘選用計時器 */
function resetMicroTimer() {
  clearInterval(microState.timerIntervalId);
  microState.timerRunning = false;
  microState.timerSecondsLeft = 180;
  microTimerDisplay.textContent = '03:00';
  microTimerBtn.textContent = '⏱️ 開始 3 分鐘計時';
}

/** 轉動微行動急救轉盤 */
function spinMicroWheel() {
  if (microState.isSpinning) return;

  microState.isSpinning = true;
  spinWheelBtn.disabled = true;
  spinWheelBtn.textContent = '🎡 轉盤轉動中...';
  microFeedback.hidden = true;
  resetMicroTimer();

  const total = MICRO_ACTIONS.length;
  const sliceDeg = 360 / total;
  const targetIndex = Math.floor(Math.random() * total);

  // 計算讓 targetIndex 扇形中央對準頂端指針 (0deg) 的目標角度
  const desiredMod = (360 - (targetIndex * sliceDeg + sliceDeg / 2)) % 360;
  const currentMod = ((microState.currentRotation % 360) + 360) % 360;
  const delta = (desiredMod - currentMod + 360) % 360;

  microState.currentRotation += 360 * 5 + delta;
  microWheelSvg.style.transform = `rotate(${microState.currentRotation}deg)`;

  setTimeout(() => {
    microState.isSpinning = false;
    microState.selectedAction = MICRO_ACTIONS[targetIndex];
    spinWheelBtn.disabled = false;
    spinWheelBtn.textContent = '🎡 再轉一次轉盤';

    microEmptyState.hidden = true;
    microActiveTask.hidden = false;
    microTaskTitle.textContent = microState.selectedAction.title;
    microTaskDesc.textContent = microState.selectedAction.desc;
  }, 3850);
}

/** 切換 3 分鐘計時器 */
function toggleMicroTimer() {
  if (microState.timerRunning) {
    clearInterval(microState.timerIntervalId);
    microState.timerRunning = false;
    microTimerBtn.textContent = '▶ 繼續計時';
    return;
  }

  if (microState.timerSecondsLeft <= 0) {
    microState.timerSecondsLeft = 180;
  }

  microState.timerRunning = true;
  microTimerBtn.textContent = '⏸ 暫停計時';

  microState.timerIntervalId = setInterval(() => {
    microState.timerSecondsLeft -= 1;
    const mins = String(Math.floor(microState.timerSecondsLeft / 60)).padStart(2, '0');
    const secs = String(microState.timerSecondsLeft % 60).padStart(2, '0');
    microTimerDisplay.textContent = `${mins}:${secs}`;

    if (microState.timerSecondsLeft <= 0) {
      clearInterval(microState.timerIntervalId);
      microState.timerRunning = false;
      microTimerBtn.textContent = '⏱️ 重新計時';
      microFeedback.hidden = false;
      microFeedback.textContent = '⏰ 3 分鐘時間到囉！不論做完多少，你已經成功幫自己按下暫停鍵了。';
    }
  }, 1000);
}

/** 完成微行動並給予正向鼓勵 */
function completeMicroAction() {
  if (!microState.selectedAction) return;
  resetMicroTimer();
  const count = incrementTodayMicroCount();
  const praises = [
    `太棒了！你完成了「${microState.selectedAction.title}」，今天已經照顧自己 ${count} 次了 🌿`,
    `溫柔的一小步也是很棒的進展！已完成「${microState.selectedAction.title}」（今日第 ${count} 次）✨`,
    `身體動起來了，大腦也跟著喘口氣。謝謝願意照顧自己的你（今日第 ${count} 次完成）💚`
  ];
  microFeedback.hidden = false;
  microFeedback.textContent = praises[Math.floor(Math.random() * praises.length)];
}

spinWheelBtn.addEventListener('click', spinMicroWheel);
microTimerBtn.addEventListener('click', toggleMicroTimer);
microCompleteBtn.addEventListener('click', completeMicroAction);

renderMicroWheelSVG();
updateMicroCountUI();
