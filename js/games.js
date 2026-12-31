// تكملة games.js — حالة الألعاب ومنطق التشغيل الكامل

  let tttGameOver = false;

  // ==========================================
  // حالة لعبة تخمين الرقم (1 - 50)
  // ==========================================
  let guessTarget = 0;
  let guessAttempts = 0;
  const maxGuessAttempts = 5;

  // ==========================================
  // حالة لعبة الأسئلة الثقافية AI (Trivia)
  // ==========================================
  const triviaCategories = {
    all: 'جميع التصنيفات',
    religious: 'دينية',
    history: 'تاريخية',
    sports: 'رياضية',
    general: 'عامة',
    geography: 'جغرافيا'
  };

  const difficultyMeta = {
    easy: { label: 'سهل', points: 10, time: 20, color: '#10b981' },
    medium: { label: 'متوسط', points: 20, time: 15, color: '#f59e0b' },
    hard: { label: 'صعب', points: 35, time: 12, color: '#ef4444' }
  };

  // بنك احتياطي محلي (يعمل فوراً عند عدم توفر اتصال بـ AI API)
  const fallbackTriviaBank = [
    { q: 'ما هي عاصمة ليبيا؟', options: ['طرابلس', 'بنغازي', 'مصراتة', 'سبها'], a: 0, cat: 'geography', diff: 'easy' },
    { q: 'كم عدد ركعات صلاة الفجر؟', options: ['ركعتان', '3 ركعات', '4 ركعات', 'ركعة واحدة'], a: 0, cat: 'religious', diff: 'easy' },
    { q: 'في أي عام تأسست الأمم المتحدة؟', options: ['1945', '1950', '1939', '1918'], a: 0, cat: 'history', diff: 'medium' },
    { q: 'ما هو أسرع حيوان بري في العالم؟', options: ['الفهد', 'الأسد', 'النمر', 'الغزال'], a: 0, cat: 'general', diff: 'medium' },
    { q: 'من هو المنتخب الذي فاز بكأس العالم 2022؟', options: ['الأرجنتين', 'فرنسا', 'البرازيل', 'كرواتيا'], a: 0, cat: 'sports', diff: 'easy' },
    { q: 'أين تقع جبال الأنديز؟', options: ['أمريكا الجنوبية', 'أوروبا', 'آسيا', 'أفريقيا'], a: 0, cat: 'geography', diff: 'medium' },
    { q: 'من هو مؤلف كتاب مقدمة ابن خلدون؟', options: ['ابن خلدون', 'ابن سينا', 'الرازي', 'الفارابي'], a: 0, cat: 'history', diff: 'hard' },
    { q: 'كم عدد سور القرآن الكريم؟', options: ['114', '110', '120', '112'], a: 0, cat: 'religious', diff: 'easy' },
    { q: 'ما هو العنصر الكيميائي الذي رمزه Au؟', options: ['الذهب', 'الفضة', 'الحديد', 'النحاس'], a: 0, cat: 'general', diff: 'hard' },
    { q: 'كم عدد لاعبي فريق كرة اليد في الملعب؟', options: ['7', '6', '5', '11'], a: 0, cat: 'sports', diff: 'medium' }
  ];

  let triviaQueue = [];
  let usedQuestions = new Set();
  let triviaState = {
    category: 'all',
    round: 0,
    totalRounds: 5,
    score: 0,
    streak: 0,
    timerId: null,
    timeLeft: 0,
    isFetching: false,
    currentQuestion: null,
    locked: false
  };

  // ==========================================
  // حالة ركلات الجزاء وحجر ورقة مقص
  // ==========================================
  let penaltyState = { shots: 0, goals: 0, message: 'اختر زاوية التسديد!' };
  let rpsState = { wins: 0, losses: 0, ties: 0, message: 'اختر رمزك لبدء المواجهة!' };

  // ==========================================
  // التهيئة وبناء الواجهة
  // ==========================================
  function init(selector = '#gaming-controls') {
    containerEl = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (!containerEl) return;
    renderMenu();
  }

  function configureTriviaApi({ endpoint, apiKey, model } = {}) {
    if (endpoint) triviaApiConfig.endpoint = endpoint;
    if (apiKey !== undefined) triviaApiConfig.apiKey = apiKey;
    if (model) triviaApiConfig.model = model;
  }

  function clearTimers() {
    if (triviaState.timerId) {
      clearInterval(triviaState.timerId);
      triviaState.timerId = null;
    }
  }

  function renderMenu() {
    clearTimers();
    activeGame = null;
    containerEl.innerHTML = `
      <div style="background:#1f2937; padding:14px; border-radius:12px; color:#fff; font-family:system-ui, sans-serif;">
        <div style="font-size:15px; font-weight:bold; margin-bottom:10px; text-align:center;">اختر اللعبة</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <button data-game="trivia" style="padding:10px; border:none; border-radius:8px; background:#10b981; color:#fff; font-weight:bold; cursor:pointer;">تحدي المعلومات (AI)</button>
          <button data-game="penalty" style="padding:10px; border:none; border-radius:8px; background:#f59e0b; color:#111; font-weight:bold; cursor:pointer;">ركلات الجزاء</button>
          <button data-game="rps" style="padding:10px; border:none; border-radius:8px; background:#ec4899; color:#fff; font-weight:bold; cursor:pointer;">حجر ورقة مقص</button>
          <button data-game="ttt" style="padding:10px; border:none; border-radius:8px; background:#4f46e5; color:#fff; font-weight:bold; cursor:pointer;">إكس أو (X O)</button>
          <button data-game="guess" style="grid-column:span 2; padding:10px; border:none; border-radius:8px; background:#3b82f6; color:#fff; font-weight:bold; cursor:pointer;">تخمين الرقم (1 - 50)</button>
        </div>
      </div>
    `;

    containerEl.querySelectorAll('[data-game]').forEach(btn => {
      btn.addEventListener('click', () => {
        const g = btn.dataset.game;
        if (g === 'trivia') renderTriviaSetup();
        else if (g === 'penalty') startPenalty();
        else if (g === 'rps') startRPS();
        else if (g === 'ttt') startTicTacToe();
        else if (g === 'guess') startNumberGuessing();
      });
    });
  }

  function backButtonHtml() {
    return `<button class="mg-back" style="background:#374151; color:#fff; border:none; padding:4px 10px; border-radius:6px; font-size:12px; cursor:pointer;">القائمة</button>`;
  }

  function bindBackButton() {
    containerEl.querySelectorAll('.mg-back').forEach(btn => {
      btn.addEventListener('click', renderMenu);
    });
  }

  // ==========================================
  // 1. لعبة الأسئلة الثقافية AI (Trivia)
  // ==========================================
  function getTargetDifficulty(roundNumber) {
    if (roundNumber <= 2) return 'easy';
    if (roundNumber <= 4) return 'medium';
    return 'hard';
  }

  async function fetchMoreTriviaQuestions(category = 'all', difficulty = null) {
    if (triviaState.isFetching) return [];
    triviaState.isFetching = true;

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (triviaApiConfig.apiKey) {
        headers['Authorization'] = `Bearer ${triviaApiConfig.apiKey}`;
      }

      const res = await fetch(triviaApiConfig.endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: triviaApiConfig.model,
          category,
          difficulty,
          count: triviaApiConfig.batchSize,
          exclude: Array.from(usedQuestions).slice(-30)
        })
      });

      if (!res.ok) throw new Error('AI API unavailable');
      const data = await res.json();
      const incoming = Array.isArray(data.questions) ? data.questions : [];
      const fresh = incoming.filter(item => item && item.q && !usedQuestions.has(item.q));
      triviaQueue.push(...fresh);
      return fresh;
    } catch {
      // استخدام البنك المحلي الاحتياطي عند عدم توفر اتصال بالسيرفر
      const localPool = fallbackTriviaBank.filter(item => {
        const catOk = category === 'all' || item.cat === category;
        const notUsed = !usedQuestions.has(item.q);
        return catOk && notUsed;
      });
      const source = localPool.length > 0 ? localPool : fallbackTriviaBank;
      const shuffled = [...source].sort(() => Math.random() - 0.5);
      triviaQueue.push(...shuffled);
      return shuffled;
    } finally {
      triviaState.isFetching = false;
    }
  }

  function renderTriviaSetup() {
    clearTimers();
    activeGame = 'trivia';
    containerEl.innerHTML = `
      <div style="background:#1f2937; padding:14px; border-radius:12px; color:#fff;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <span style="font-weight:bold;">تحدي المعلومات العامة</span>
          ${backButtonHtml()}
        </div>
        <p style="font-size:12px; color:#9ca3af; margin:0 0 8px;">5 جولات متدرجة الصعوبة (سؤالين سهلين، سؤالين متوسطين، وسؤال صعب)</p>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          ${Object.entries(triviaCategories).map(([key, label]) => `
            <button data-cat="${key}" style="padding:8px; border:none; border-radius:8px; background:#374151; color:#fff; cursor:pointer; font-size:13px;">${label}</button>
          `).join('')}
        </div>
      </div>
    `;
    bindBackButton();
    containerEl.querySelectorAll('[data-cat]').forEach(btn => {
      btn.addEventListener('click', () => startTrivia(btn.dataset.cat));
    });
  }

  async function startTrivia(category = 'all') {
    triviaState.category = category;
    triviaState.round = 1;
    triviaState.score = 0;
    triviaState.streak = 0;
    triviaQueue = [];
    await fetchMoreTriviaQuestions(category);
    showNextTriviaQuestion();
  }

  async function showNextTriviaQuestion() {
    clearTimers();
    if (triviaState.round > triviaState.totalRounds) {
      renderTriviaSummary();
      return;
    }

    const neededDiff = getTargetDifficulty(triviaState.round);
    if (triviaQueue.length <= triviaApiConfig.prefetchThreshold) {
      fetchMoreTriviaQuestions(triviaState.category, neededDiff);
    }

    let idx = triviaQueue.findIndex(item => item.diff === neededDiff && !usedQuestions.has(item.q));
    if (idx === -1) idx = triviaQueue.findIndex(item => !usedQuestions.has(item.q));

    let qObj;
    if (idx !== -1) {
      qObj = triviaQueue.splice(idx, 1)[0];
    } else {
      await fetchMoreTriviaQuestions(triviaState.category, neededDiff);
      qObj = triviaQueue.shift() || fallbackTriviaBank[Math.floor(Math.random() * fallbackTriviaBank.length)];
    }

    usedQuestions.add(qObj.q);
    triviaState.currentQuestion = qObj;
    triviaState.locked = false;

    const meta = difficultyMeta[qObj.diff] || difficultyMeta.medium;
    triviaState.timeLeft = meta.time;

    containerEl.innerHTML = `
      <div style="background:#1f2937; padding:14px; border-radius:12px; color:#fff;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; font-size:12px;">
          <span>جولة ${triviaState.round}/${triviaState.totalRounds} | <b style="color:${meta.color}">${meta.label}</b></span>
          <span id="mg-timer" style="color:#fbbf24; font-weight:bold;">${triviaState.timeLeft}ث</span>
          ${backButtonHtml()}
        </div>
        <div style="font-size:11px; color:#9ca3af; margin-bottom:6px;">التصنيف: ${triviaCategories[qObj.cat] \vert{}\vert{} 'عامة'} \vert{} النقاط: ${triviaState.score}</div>};
        <p style="font-size:15px; font-weight:bold; margin:0 0 12px;">${qObj.q}</p>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          ${qObj.options.map((opt, i) => `
            <button data-opt="${i}" style="padding:10px; border:1px solid #374151; border-radius:8px; background:#111827; color:#fff; cursor:pointer; font-size:13px;">${opt}</button>
          `).join('')}
        </div>
        <div id="mg-trivia-feedback" style="margin-top:10px; font-size:13px; text-align:center;"></div>
      </div>
    `;

    bindBackButton();
    const timerEl = document.getElementById('mg-timer');
    triviaState.timerId = setInterval(() => {
      triviaState.timeLeft--;
      if (timerEl) timerEl.textContent = `${triviaState.timeLeft}ث`;
      if (triviaState.timeLeft <= 0) {
        handleTriviaAnswer(-1);
      }
    }, 1000);

    containerEl.querySelectorAll('[data-opt]').forEach(btn => {
      btn.addEventListener('click', () => handleTriviaAnswer(parseInt(btn.dataset.opt, 10)));
    });
  }

  function handleTriviaAnswer(selectedIndex) {
    if (triviaState.locked) return;
    triviaState.locked = true;
    clearTimers();

    const qObj = triviaState.currentQuestion;
    const meta = difficultyMeta[qObj.diff] || difficultyMeta.medium;
    const feedbackEl = document.getElementById('mg-trivia-feedback');
    const buttons = containerEl.querySelectorAll('[data-opt]');

    buttons.forEach((btn, i) => {
      btn.disabled = true;
      if (i === qObj.a) btn.style.background = '#059669';
      else if (i === selectedIndex && selectedIndex !== qObj.a) btn.style.background = '#dc2626';
    });

    if (selectedIndex === qObj.a) {
      triviaState.streak++;
      triviaState.score += meta.points;
      if (feedbackEl) feedbackEl.innerHTML = `<span style="color:#34d399;">إجابة صحيحة! +${meta.points} نقطة</span>`;
    } else if (selectedIndex === -1) {
      triviaState.streak = 0;
      if (feedbackEl) feedbackEl.innerHTML = `<span style="color:#f87171;">انتهى الوقت! الإجابة: ${qObj.options[qObj.a]}</span>`;
    } else {
      triviaState.streak = 0;
      if (feedbackEl) feedbackEl.innerHTML = `<span style="color:#f87171;">خطأ! الإجابة الصحيحة: ${qObj.options[qObj.a]}</span>`;
    }

    setTimeout(() => {
      triviaState.round++;
      showNextTriviaQuestion();
    }, 1400);
  }

  function renderTriviaSummary() {
    clearTimers();
    containerEl.innerHTML = `
      <div style="background:#1f2937; padding:16px; border-radius:12px; color:#fff; text-align:center;">
        <h3 style="margin:0 0 8px;">انتهت الجولة!</h3>
        <p style="font-size:18px; color:#10b981; margin:0 0 12px;">مجموع نقاطك: ${triviaState.score}</p>
        <div style="display:flex; justify-content:center; gap:8px;">
          <button id="mg-trivia-replay" style="padding:8px 16px; border:none; border-radius:8px; background:#10b981; color:#fff; font-weight:bold; cursor:pointer;">جولة جديدة</button>
          ${backButtonHtml()}
        </div>
      </div>
    `;
    bindBackButton();
    document.getElementById('mg-trivia-replay').addEventListener('click', () => startTrivia(triviaState.category));
  }

  // ==========================================
  // 2. لعبة ركلات الجزاء
  // ==========================================
  function startPenalty() {
    activeGame = 'penalty';
    penaltyState = { shots: 0, goals: 0, message: 'اختر زاوية التسديد!' };
    renderPenalty();
  }

  function renderPenalty() {
    containerEl.innerHTML = `
      <div style="background:#1f2937; padding:14px; border-radius:12px; color:#fff; text-align:center;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <span style="font-size:13px;">الأهداف: ${penaltyState.goals} / ${penaltyState.shots}</span>${backButtonHtml()}
        </div>
        <p style="font-size:14px; margin:0 0 12px;">${penaltyState.message}</p>
        <div style="display:flex; justify-content:center; gap:8px;">
          <button class="mg-kick" data-dir="يسار" style="padding:10px 16px; border:none; border-radius:8px; background:#f59e0b; color:#111; font-weight:bold; cursor:pointer;">يسار</button>
          <button class="mg-kick" data-dir="وسط" style="padding:10px 16px; border:none; border-radius:8px; background:#f59e0b; color:#111; font-weight:bold; cursor:pointer;">وسط</button>
          <button class="mg-kick" data-dir="يمين" style="padding:10px 16px; border:none; border-radius:8px; background:#f59e0b; color:#111; font-weight:bold; cursor:pointer;">يمين</button>
        </div>
      </div>
    `;
    bindBackButton();
    containerEl.querySelectorAll('.mg-kick').forEach(btn => {
      btn.addEventListener('click', () => {
        const dirs = ['يسار', 'وسط', 'يمين'];
        const keeper = dirs[Math.floor(Math.random() * 3)];
        const shot = btn.dataset.dir;
        penaltyState.shots++;
        if (shot !== keeper) {
          penaltyState.goals++;
          penaltyState.message = `هدف! سددت ${shot} والحارس ارتمى لـ ${keeper}`;
        } else {
          penaltyState.message = `تصدى لها الحارس في
