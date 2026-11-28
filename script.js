(() => {
  const stageOrder = [
    "stage-intro",
    "stage-letter",
    "stage-portrait",
    "stage-cake",
    "stage-wish",
    "stage-duel",
    "stage-show",
    "stage-final",
  ];

  const notesData = [
    {
      title: "气质与自信",
      body: "愿你状态越来越好，气质更从容，自信更清晰。漂亮是认真生活时自然带出的锋芒。",
    },
    {
      title: "峡谷再进一步",
      body: "愿你王者段位稳步向上，操作更稳，意识更准。掉分绕道，上分顺利，每一局都打得痛快。",
    },
    {
      title: "万事胜意",
      body: "愿二十岁之后的路，比从前更顺、更开阔。学业事业生活都有回响，所愿渐次抵达。",
    },
  ];

  const choiceMap = {
    rock: { label: "石", beats: "scissors" },
    scissors: { label: "剪", beats: "paper" },
    paper: { label: "布", beats: "rock" },
  };
  const choiceKeys = Object.keys(choiceMap);

  const wishLines =
    "二十岁，是新阶段的起点。\n愿你沉淀得更稳，也走得更远；\n愿你外表与内在同频变好，\n愿你王者段位更上一层楼。";

  const finalBlessing =
    "思颖：\n\n二十岁生日快乐。\n祝你越来越好——心态更稳，状态更亮，日子更有盼头。\n也祝你越来越漂亮，气质与自信一起升级。\n王者荣耀段位继续冲，团战有章法，上分有结果。\n新的一岁，愿你所求皆有回应，所行皆有力量。\n\n生日快乐。";

  const $ = (id) => document.getElementById(id);
  const sparksEl = $("sparks");
  const canvas = $("fx");
  const ctx = canvas.getContext("2d");
  const musicBtn = $("btn-music");
  const musicText = $("music-text");
  const bgm = $("bgm");
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    window.matchMedia("(max-width: 768px)").matches;
  let musicOn = false;
  let audioUnlocked = false;
  let lastFireworkSfx = 0;
  let lastWhooshSfx = 0;
  let lastClickSfx = 0;
  let envelopeOpened = false;
  const MAX_PARTICLES = isMobile ? 180 : 420;
  const sfxMap = {
    click: $("sfx-click"),
    ding: $("sfx-ding"),
    firework: $("sfx-firework"),
    whoosh: $("sfx-whoosh"),
  };

  function syncMusicUI() {
    musicBtn.classList.toggle("on", musicOn);
    musicBtn.setAttribute("aria-pressed", musicOn ? "true" : "false");
    musicText.textContent = musicOn ? "音乐开" : "音乐";
  }

  // 手机必须在点击手势里同步调用 play()；解锁音效时不要 pause 背景乐
  function unlockAudio() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    Object.values(sfxMap).forEach((el) => {
      if (!el) return;
      try {
        const wasMuted = el.muted;
        el.muted = true;
        const p = el.play();
        const finish = () => {
          try {
            el.pause();
            el.currentTime = 0;
          } catch (_) {}
          el.muted = wasMuted;
        };
        if (p && p.then) p.then(finish).catch(finish);
        else finish();
      } catch (_) {}
    });
  }

  function playSfx(name, volume = 0.45) {
    const base = sfxMap[name];
    if (!base || !base.src) return;
    try {
      const node = new Audio(base.currentSrc || base.src);
      node.playsInline = true;
      node.setAttribute("playsinline", "true");
      node.setAttribute("webkit-playsinline", "true");
      node.preload = "auto";
      node.volume = Math.max(0, Math.min(1, volume * (isMobile ? 0.95 : 1)));
      const run = node.play();
      if (run && run.catch) {
        run.catch(() => {
          try {
            base.pause();
            base.currentTime = 0;
            base.volume = Math.max(0, Math.min(1, volume));
            base.play().catch(() => {});
          } catch (_) {}
        });
      }
    } catch (_) {}
  }

  function stopMusic() {
    try {
      bgm.pause();
    } catch (_) {}
    musicOn = false;
    syncMusicUI();
  }

  function playMusic() {
    unlockAudio();
    try {
      bgm.muted = false;
      bgm.loop = true;
      bgm.volume = isMobile ? 0.5 : 0.4;
      const run = bgm.play();
      if (run && run.then) {
        run
          .then(() => {
            musicOn = true;
            syncMusicUI();
          })
          .catch(() => {
            // 再试一次：部分机型需先 load
            try {
              bgm.load();
              bgm.play()
                .then(() => {
                  musicOn = true;
                  syncMusicUI();
                })
                .catch(() => {
                  musicOn = false;
                  syncMusicUI();
                });
            } catch (_) {
              musicOn = false;
              syncMusicUI();
            }
          });
      } else {
        musicOn = !bgm.paused;
        syncMusicUI();
      }
    } catch (_) {
      musicOn = false;
      syncMusicUI();
    }
  }

  function toggleMusic() {
    unlockAudio();
    if (musicOn && !bgm.paused) stopMusic();
    else playMusic();
  }

  document.addEventListener(
    "touchstart",
    (e) => {
      unlockAudio();
      const t = e.target.closest("button, [role='button'], .keyword, .quiz-option, .rps-btn, .envelope");
      if (!t || t.id === "btn-music") return;
      const now = performance.now();
      if (now - lastClickSfx < 90) return;
      lastClickSfx = now;
      playSfx("click", 0.3);
    },
    { capture: true, passive: true }
  );

  document.addEventListener(
    "click",
    (e) => {
      unlockAudio();
      const t = e.target.closest("button, [role='button'], .keyword, .quiz-option, .rps-btn, .envelope");
      if (!t || t.id === "btn-music") return;
      if (isMobile) return; // 手机端交给 touchstart，避免双触发
      const now = performance.now();
      if (now - lastClickSfx < 90) return;
      lastClickSfx = now;
      playSfx("click", 0.3);
    },
    true
  );

  bgm.addEventListener("play", () => {
    musicOn = true;
    syncMusicUI();
  });
  bgm.addEventListener("pause", () => {
    if (!bgm.ended) {
      musicOn = false;
      syncMusicUI();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && musicOn && bgm.paused) {
      const run = bgm.play();
      if (run && run.catch) run.catch(() => {});
    }
  });

  let cakeLit = false;
  let cakeBlown = false;
  let litKeywords = 0;
  let wins = 0;
  let losses = 0;
  let rounds = 0;
  let duelBusy = false;
  let unlockedNotes = 0;
  let quizSet = [];
  let quizIndex = 0;
  let answeredCount = 0;
  let skippedCount = 0;
  let quizDone = false;
  let showTimers = [];
  let confetti = [];
  let rockets = [];
  let animatingFx = false;
  let grandShow = false;
  const fireworkColors = [
    "#a8895a",
    "#c4a574",
    "#e6d5b5",
    "#fffef9",
    "#d4c0a0",
    "#8b6b4a",
    "#f0e0b8",
    "#ffe8c8",
  ];
  const grandColors = [
    "#ffd700",
    "#ffe9a8",
    "#fff6de",
    "#ffb347",
    "#ff8fab",
    "#ffd6e0",
    "#c9f0ff",
    "#a8e6cf",
    "#f6d6ad",
    "#ffffff",
    "#e0b0ff",
    "#ff6b6b",
  ];

  function ensureFxLoop() {
    if (!animatingFx) {
      animatingFx = true;
      requestAnimationFrame(tickFx);
    }
  }

  function showStage(id) {
    stageOrder.forEach((sid) => {
      $(sid).classList.toggle("active", sid === id);
    });
    document.body.classList.toggle("show-mode", id === "stage-show");
    updateProgress(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clearShowTimers() {
    showTimers.forEach((t) => clearTimeout(t));
    showTimers = [];
  }

  function later(fn, ms) {
    const id = setTimeout(fn, ms);
    showTimers.push(id);
    return id;
  }

  function updateProgress(stageId) {
    const current = $(stageId).dataset.step;
    const steps = [...document.querySelectorAll(".progress span")];
    const idx = steps.findIndex((s) => s.dataset.step === current);
    steps.forEach((s, i) => {
      s.classList.toggle("on", i === idx);
      s.classList.toggle("done", i < idx);
    });
  }

  function spawnSparks(count = isMobile ? 8 : 14) {
    sparksEl.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "spark";
      s.style.left = `${Math.random() * 100}%`;
      s.style.animationDuration = `${10 + Math.random() * 12}s`;
      s.style.animationDelay = `${Math.random() * 8}s`;
      const size = `${2 + Math.random() * 2}px`;
      s.style.width = size;
      s.style.height = size;
      sparksEl.appendChild(s);
    }
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function trimParticles() {
    if (confetti.length > MAX_PARTICLES) {
      confetti.splice(0, confetti.length - MAX_PARTICLES);
    }
  }

  function burstConfetti(x, y, amount = 70) {
    const n = isMobile ? Math.min(amount, 36) : amount;
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.8 + Math.random() * 5.5;
      confetti.push({
        type: "confetti",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        g: 0.1 + Math.random() * 0.07,
        w: 3 + Math.random() * 4,
        h: 5 + Math.random() * 7,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.2,
        color: fireworkColors[i % fireworkColors.length],
        life: 80 + Math.random() * 35,
        maxLife: 115,
      });
    }
    trimParticles();
    ensureFxLoop();
  }

  function palette() {
    return grandShow ? grandColors : fireworkColors;
  }

  function explodeFirework(x, y, power = 1, withSound = true) {
    const now = performance.now();
    if (withSound && now - lastFireworkSfx > (grandShow ? (isMobile ? 180 : 100) : 60)) {
      lastFireworkSfx = now;
      playSfx("firework", grandShow ? 0.3 + Math.random() * 0.14 : 0.24);
    }
    const colors = palette();
    const color = colors[Math.floor(Math.random() * colors.length)];
    const base = grandShow ? (isMobile ? 28 : 70) : (isMobile ? 18 : 48);
    const count = Math.floor(base * power + Math.random() * (isMobile ? 10 : 24));
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
      const speed = (2.2 + Math.random() * (grandShow ? 5.5 : 4.2)) * power;
      const life = (grandShow ? 60 : 48) + Math.random() * 40;
      confetti.push({
        type: "spark",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        g: 0.035 + Math.random() * 0.04,
        drag: grandShow ? 0.988 : 0.985,
        r: 1.3 + Math.random() * 2.1 * power,
        color: Math.random() > 0.72 ? colors[Math.floor(Math.random() * colors.length)] : color,
        life,
        maxLife: life,
        glow: !isMobile,
      });
    }
    const glitter = Math.floor((grandShow ? (isMobile ? 10 : 26) : (isMobile ? 6 : 16)) * power);
    for (let i = 0; i < glitter; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (1 + Math.random() * 2.2) * power;
      const life = 35 + Math.random() * 30;
      confetti.push({
        type: "spark",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        g: 0.025,
        drag: 0.978,
        r: 0.8 + Math.random(),
        color: "#fffef9",
        life,
        maxLife: life,
        glow: false,
      });
    }
    trimParticles();
    ensureFxLoop();
  }

  function launchRocket(x, targetY) {
    const now = performance.now();
    if (now - lastWhooshSfx > (grandShow ? (isMobile ? 160 : 110) : 50)) {
      lastWhooshSfx = now;
      playSfx("whoosh", grandShow ? 0.2 : 0.14);
    }
    const colors = palette();
    rockets.push({
      x,
      y: window.innerHeight + 10,
      vx: (Math.random() - 0.5) * (grandShow ? 1.8 : 1.2),
      vy: -(grandShow ? 8.8 : 7.5) - Math.random() * 3.8,
      targetY,
      trail: [],
      color: colors[Math.floor(Math.random() * colors.length)],
    });
    ensureFxLoop();
  }

  function launchFireworksShow() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    // 启封只做轻量效果，避免手机卡死无响应
    if (isMobile) {
      burstConfetti(w * 0.5, h * 0.42, 28);
      setTimeout(() => explodeFirework(w * 0.5, h * 0.34, 0.9, true), 40);
      setTimeout(() => explodeFirework(w * 0.3, h * 0.28, 0.75, false), 220);
      setTimeout(() => explodeFirework(w * 0.7, h * 0.3, 0.75, false), 360);
      return;
    }
    const waves = [
      [0, 3],
      [320, 4],
      [640, 3],
    ];
    waves.forEach(([delay, count]) => {
      setTimeout(() => {
        for (let i = 0; i < count; i++) {
          const x = w * (0.1 + Math.random() * 0.8);
          const targetY = h * (0.14 + Math.random() * 0.38);
          setTimeout(() => launchRocket(x, targetY), i * 100);
        }
      }, delay);
    });
    explodeFirework(w * 0.5, h * 0.32, 1.2);
    setTimeout(() => explodeFirework(w * 0.28, h * 0.28, 1, false), 200);
    setTimeout(() => explodeFirework(w * 0.72, h * 0.26, 1, false), 280);
  }

  function launchGrandFireworksShow() {
    clearShowTimers();
    grandShow = true;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const waves = isMobile ? 7 : 14;
    const waveGap = isMobile ? 1000 : 720;

    const openBursts = isMobile
      ? [
          [0, 0.5, 0.32, 1.2],
          [180, 0.25, 0.26, 1],
          [280, 0.75, 0.28, 1],
        ]
      : [
          [0, 0.5, 0.3, 1.6],
          [120, 0.22, 0.26, 1.35],
          [180, 0.78, 0.24, 1.35],
          [320, 0.35, 0.2, 1.2],
          [380, 0.65, 0.22, 1.2],
        ];
    openBursts.forEach(([delay, px, py, power]) => {
      later(() => explodeFirework(w * px, h * py, power), delay);
    });

    for (let wave = 0; wave < waves; wave++) {
      later(() => {
        const count = isMobile ? 1 + Math.floor(Math.random() * 2) : 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < count; i++) {
          later(() => {
            const x = w * (0.08 + Math.random() * 0.84);
            const targetY = h * (0.12 + Math.random() * 0.45);
            launchRocket(x, targetY);
          }, i * 90);
        }
      }, 500 + wave * waveGap);
    }

    later(() => {
      for (let i = 0; i < (isMobile ? 4 : 9); i++) {
        later(() => {
          explodeFirework(w * (0.12 + Math.random() * 0.76), h * (0.16 + Math.random() * 0.32), 1.2 + Math.random() * 0.4);
        }, i * 140);
      }
    }, isMobile ? 7800 : 11000);

    later(() => {
      $("btn-to-final").classList.remove("hidden");
    }, isMobile ? 6500 : 8500);
  }

  function tickFx() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (grandShow) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.clearRect(0, 0, w, h);
    }

    // rockets
    rockets = rockets.filter((r) => {
      r.trail.push({ x: r.x, y: r.y, life: 12 });
      if (r.trail.length > 10) r.trail.shift();
      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.045;

      for (const t of r.trail) {
        t.life -= 1;
        ctx.beginPath();
        ctx.arc(t.x, t.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.globalAlpha = Math.max(0, t.life / 14);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = "#fffef9";
      ctx.globalAlpha = 1;
      ctx.fill();

      if (r.y <= r.targetY || r.vy >= -1.2) {
        explodeFirework(r.x, r.y, 0.95 + Math.random() * 0.55);
        return false;
      }
      return true;
    });

    confetti = confetti.filter((p) => p.life > 0);
    for (const p of confetti) {
      if (p.drag) {
        p.vx *= p.drag;
        p.vy *= p.drag;
      }
      p.vy += p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 1;
      const alpha = Math.max(0, p.life / (p.maxLife || 90));

      ctx.globalAlpha = alpha;
      if (p.type === "spark") {
        if (p.glow && !isMobile) {
          ctx.shadowBlur = grandShow ? 12 : 7;
          ctx.shadowColor = p.color;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (grandShow && !isMobile ? 1.1 : 1), 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      } else {
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    if (confetti.length || rockets.length) requestAnimationFrame(tickFx);
    else {
      animatingFx = false;
      ctx.clearRect(0, 0, w, h);
    }
  }

  function typeText(el, text, speed = 36) {
    return new Promise((resolve) => {
      el.innerHTML = "";
      const cursor = document.createElement("span");
      cursor.className = "cursor";
      let i = 0;
      const tick = () => {
        if (i <= text.length) {
          el.textContent = text.slice(0, i);
          el.appendChild(cursor);
          i += 1;
          setTimeout(tick, speed);
        } else {
          cursor.remove();
          resolve();
        }
      };
      tick();
    });
  }

  function buildCandles() {
    const wrap = $("candles");
    wrap.innerHTML = "";
    for (let i = 0; i < 5; i++) {
      const c = document.createElement("div");
      c.className = "candle";
      const f = document.createElement("span");
      f.className = "flame";
      c.appendChild(f);
      wrap.appendChild(c);
    }
  }

  function fillNotesPreview() {
    document.querySelectorAll(".note").forEach((note, idx) => {
      const data = notesData[idx];
      note.querySelector(".note-title").textContent = data.title;
      note.querySelector(".note-body").textContent = data.body;
    });
  }

  function setRpsEnabled(enabled) {
    document.querySelectorAll(".rps-btn").forEach((btn) => {
      btn.disabled = !enabled;
    });
  }

  function shuffle(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function pickQuizSet() {
    const bank = window.HONOR_QUESTIONS || [];
    quizSet = shuffle(bank).slice(0, 5);
    quizIndex = 0;
    answeredCount = 0;
    skippedCount = 0;
    quizDone = false;
  }

  function updateQuizProgress() {
    $("quiz-progress").textContent = quizDone
      ? "挑战完成"
      : `第 ${Math.min(quizIndex + 1, 5)} / 5 题`;
    [...$("quiz-dots").children].forEach((dot, i) => {
      dot.classList.toggle("done", i < quizIndex || (quizDone && i < 5));
      dot.classList.toggle("now", !quizDone && i === quizIndex);
    });
  }

  function showQuizPanel() {
    $("quiz-board").classList.remove("hidden");
    $("rps-panel").classList.add("hidden");
  }

  function showRpsPanel() {
    $("quiz-board").classList.add("hidden");
    $("rps-panel").classList.remove("hidden");
    $("hand-you").textContent = "—";
    $("hand-page").textContent = "—";
    $("duel-result").textContent = "请选择：石 · 剪 · 布";
    $("duel-result").className = "duel-result";
    document.querySelectorAll(".rps-btn").forEach((b) => b.classList.remove("selected"));
    setRpsEnabled(true);
  }

  function renderQuestion() {
    if (quizDone || quizIndex >= quizSet.length) return;
    const item = quizSet[quizIndex];
    updateQuizProgress();
    $("quiz-question").textContent = item.q;
    $("quiz-feedback").textContent = "";
    $("quiz-feedback").className = "quiz-feedback";
    $("btn-skip-rps").disabled = false;

    const box = $("quiz-options");
    box.innerHTML = "";
    item.options.forEach((text, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option";
      btn.textContent = `${"ABCD"[idx]}. ${text}`;
      btn.addEventListener("click", () => handleAnswer(idx, btn));
      box.appendChild(btn);
    });
  }

  function handleAnswer(idx, clickedBtn) {
    if (quizDone || duelBusy) return;
    const item = quizSet[quizIndex];
    const buttons = [...$("quiz-options").children];
    buttons.forEach((b) => (b.disabled = true));
    $("btn-skip-rps").disabled = true;

    if (idx === item.a) {
      clickedBtn.classList.add("correct");
      $("quiz-feedback").textContent = "回答正确";
      $("quiz-feedback").className = "quiz-feedback ok";
      playSfx("ding", 0.38);
      answeredCount += 1;
      setTimeout(() => completeCurrentQuestion(false), 650);
    } else {
      clickedBtn.classList.add("wrong");
      buttons[item.a].classList.add("correct");
      $("quiz-feedback").textContent = "答错了，可重试或猜拳跳过";
      $("quiz-feedback").className = "quiz-feedback bad";
      setTimeout(() => {
        buttons.forEach((b) => {
          b.disabled = false;
          b.classList.remove("wrong", "correct");
        });
        $("btn-skip-rps").disabled = false;
        $("quiz-feedback").textContent = "";
        $("quiz-feedback").className = "quiz-feedback";
      }, 900);
    }
  }

  function completeCurrentQuestion(skipped) {
    if (skipped) skippedCount += 1;
    quizIndex += 1;
    updateQuizProgress();

    if (quizIndex >= quizSet.length) {
      finishQuiz();
      return;
    }
    showQuizPanel();
    renderQuestion();
  }

  function unlockAllNotes() {
    document.querySelectorAll(".note").forEach((note) => {
      note.classList.remove("locked");
      note.classList.add("unlocked");
    });
    unlockedNotes = notesData.length;
    $("notes").classList.remove("hidden");
    $("btn-to-show").classList.remove("hidden");
    burstConfetti(window.innerWidth / 2, window.innerHeight * 0.45, 80);
  }

  function finishQuiz() {
    quizDone = true;
    updateQuizProgress();
    $("quiz-board").classList.add("hidden");
    $("rps-panel").classList.add("hidden");
    unlockAllNotes();
  }

  function startQuiz() {
    pickQuizSet();
    $("notes").classList.add("hidden");
    $("btn-to-show").classList.add("hidden");
    $("btn-to-final").classList.add("hidden");
    document.querySelectorAll(".note").forEach((n) => {
      n.classList.add("locked");
      n.classList.remove("unlocked");
    });
    unlockedNotes = 0;
    showQuizPanel();
    renderQuestion();
  }

  function playRound(playerChoice) {
    if (duelBusy || quizDone) return;
    duelBusy = true;
    setRpsEnabled(false);

    document.querySelectorAll(".rps-btn").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.choice === playerChoice);
    });

    const pageChoice = choiceKeys[Math.floor(Math.random() * choiceKeys.length)];
    const youEl = $("hand-you");
    const pageEl = $("hand-page");
    const resultEl = $("duel-result");

    youEl.textContent = "…";
    pageEl.textContent = "…";
    resultEl.className = "duel-result";
    resultEl.textContent = "出拳中";

    let ticks = 0;
    const spin = setInterval(() => {
      pageEl.textContent = choiceMap[choiceKeys[ticks % 3]].label;
      ticks += 1;
    }, 90);

    setTimeout(() => {
      clearInterval(spin);
      youEl.textContent = choiceMap[playerChoice].label;
      pageEl.textContent = choiceMap[pageChoice].label;
      youEl.classList.remove("pulse");
      pageEl.classList.remove("pulse");
      void youEl.offsetWidth;
      youEl.classList.add("pulse");
      pageEl.classList.add("pulse");

      rounds += 1;
      let outcome = "draw";
      if (playerChoice === pageChoice) outcome = "draw";
      else if (choiceMap[playerChoice].beats === pageChoice) outcome = "win";
      else outcome = "lose";

      if (outcome === "win") {
        wins += 1;
        resultEl.textContent = "猜拳成功 · 本题已跳过";
        resultEl.className = "duel-result win";
        setTimeout(() => {
          duelBusy = false;
          completeCurrentQuestion(true);
        }, 700);
      } else if (outcome === "lose") {
        losses += 1;
        resultEl.textContent = "惜败 · 可再试或返回答题";
        resultEl.className = "duel-result lose";
        duelBusy = false;
        setRpsEnabled(true);
      } else {
        resultEl.textContent = "平局 · 再定胜负";
        resultEl.className = "duel-result draw";
        duelBusy = false;
        setRpsEnabled(true);
      }

      document.querySelectorAll(".rps-btn").forEach((btn) => btn.classList.remove("selected"));
    }, 720);
  }

  // Intro
  musicBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleMusic();
  });

  function openEnvelope() {
    if (envelopeOpened) return;
    envelopeOpened = true;
    const btn = $("btn-envelope");
    btn.classList.add("open");
    btn.style.pointerEvents = "none";

    // 先切页，保证手机有响应；音效和烟花延后一点点
    setTimeout(() => showStage("stage-letter"), isMobile ? 420 : 700);
    try {
      unlockAudio();
      playMusic();
      playSfx("click", 0.28);
    } catch (_) {}
    setTimeout(() => {
      try {
        launchFireworksShow();
      } catch (_) {}
    }, isMobile ? 80 : 0);
  }

  $("btn-envelope").addEventListener("click", openEnvelope);
  $("btn-envelope").addEventListener(
    "touchend",
    (e) => {
      e.preventDefault();
      openEnvelope();
    },
    { passive: false }
  );

  $("btn-to-portrait").addEventListener("click", () => showStage("stage-portrait"));

  // Keywords
  document.querySelectorAll(".keyword").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.classList.contains("on")) return;
      btn.classList.add("on");
      litKeywords += 1;
      $("portrait-note").textContent = `已点亮 ${litKeywords} / 8`;
      if (litKeywords >= 8) {
        $("btn-to-cake").classList.remove("hidden");
        burstConfetti(window.innerWidth / 2, window.innerHeight * 0.45, 55);
      }
    });
  });

  $("btn-to-cake").addEventListener("click", () => showStage("stage-cake"));

  // Cake
  const cake = $("cake");
  const cakeHint = $("cake-hint");
  const blowBtn = $("btn-blow");

  function lightCake() {
    if (cakeLit || cakeBlown) return;
    cakeLit = true;
    cake.classList.add("lit");
    cakeHint.textContent = "许个愿，再吹灭蜡烛";
    blowBtn.classList.remove("hidden");
  }

  cake.addEventListener("click", lightCake);
  cake.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      lightCake();
    }
  });

  blowBtn.addEventListener("click", () => {
    if (!cakeLit || cakeBlown) return;
    cakeBlown = true;
    cake.classList.add("blown");
    cakeHint.textContent = "愿望已记下";
    blowBtn.classList.add("hidden");
    burstConfetti(window.innerWidth / 2, window.innerHeight * 0.35, 100);
    setTimeout(() => {
      showStage("stage-wish");
      runWishStage();
    }, 850);
  });

  async function runWishStage() {
    const next = $("btn-to-duel");
    const strip = $("quote-strip");
    next.classList.add("hidden");
    strip.hidden = true;
    await typeText($("wish-title"), "生日快乐", 65);
    await typeText($("wish-text"), wishLines, 30);
    strip.hidden = false;
    next.classList.remove("hidden");
  }

  $("btn-to-duel").addEventListener("click", () => {
    showStage("stage-duel");
    startQuiz();
  });

  $("btn-skip-rps").addEventListener("click", () => {
    if (quizDone || duelBusy) return;
    showRpsPanel();
  });

  $("btn-cancel-rps").addEventListener("click", () => {
    if (duelBusy) return;
    showQuizPanel();
  });

  document.querySelectorAll(".rps-btn").forEach((btn) => {
    btn.addEventListener("click", () => playRound(btn.dataset.choice));
  });

  $("btn-to-show").addEventListener("click", () => {
    $("btn-to-final").classList.add("hidden");
    showStage("stage-show");
    launchGrandFireworksShow();
  });

  $("btn-to-final").addEventListener("click", async () => {
    clearShowTimers();
    grandShow = false;
    confetti = [];
    rockets = [];
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    $("final-stats").innerHTML = `
      <span>答对 ${answeredCount}</span>
      <span>跳过 ${skippedCount}</span>
      <span>猜拳胜 ${wins}</span>
      <span>关键词 ${litKeywords}/8</span>
    `;
    showStage("stage-final");
    burstConfetti(window.innerWidth / 2, window.innerHeight * 0.3, 110);
    await typeText($("final-message"), finalBlessing, 26);
  });

  $("btn-replay").addEventListener("click", () => {
    clearShowTimers();
    grandShow = false;
    cakeLit = false;
    cakeBlown = false;
    litKeywords = 0;
    wins = 0;
    losses = 0;
    rounds = 0;
    duelBusy = false;
    unlockedNotes = 0;
    quizSet = [];
    quizIndex = 0;
    answeredCount = 0;
    skippedCount = 0;
    quizDone = false;

    cake.classList.remove("lit", "blown");
    cakeHint.textContent = "点击蛋糕，点亮蜡烛";
    blowBtn.classList.add("hidden");
    $("btn-to-cake").classList.add("hidden");
    $("btn-to-duel").classList.add("hidden");
    $("btn-to-show").classList.add("hidden");
    $("btn-to-final").classList.add("hidden");
    $("notes").classList.add("hidden");
    $("quote-strip").hidden = true;
    $("wish-title").textContent = "";
    $("wish-text").textContent = "";
    $("final-message").textContent = "";
    $("final-stats").innerHTML = "";
    $("portrait-note").textContent = "已点亮 0 / 8";
    $("duel-result").textContent = "请选择：石 · 剪 · 布";
    $("duel-result").className = "duel-result";
    $("hand-you").textContent = "—";
    $("hand-page").textContent = "—";
    $("quiz-feedback").textContent = "";
    $("quiz-options").innerHTML = "";
    $("btn-envelope").classList.remove("open");
    $("btn-envelope").style.pointerEvents = "";
    envelopeOpened = false;
    showQuizPanel();

    document.querySelectorAll(".keyword").forEach((k) => k.classList.remove("on"));
    document.querySelectorAll(".note").forEach((n) => {
      n.classList.add("locked");
      n.classList.remove("unlocked");
    });
    document.querySelectorAll(".rps-btn").forEach((b) => b.classList.remove("selected"));
    setRpsEnabled(true);
    showStage("stage-intro");
  });

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  spawnSparks();
  buildCandles();
  fillNotesPreview();
  updateProgress("stage-intro");
  syncMusicUI();
})();
