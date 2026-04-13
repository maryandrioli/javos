/**
 * Vanilla JS game engine for exported standalone HTML quiz games.
 * Features: TTS, timer, keyboard nav, audio description (main + options),
 * auto-read AD on image load, W to pause/resume TTS, sound FX, auto-advance 2s.
 */
export function getGameEngineScript(): string {
  return `
(function() {
  var data = window.GAME_DATA;
  var root = document.getElementById('game-root');
  var currentIndex = 0;
  var score = 0;
  var total = data.questions.length;
  var answered = false;
  var timerSeconds = data.timerSeconds || 0;
  var audioCtx = null;
  var tickTimeout = null;
  var continuousOsc = null;
  var continuousGain = null;
  var animationFrame = null;
  var autoAdvanceTimer = null;
  var focusedOption = -1;
  var gameScreen = 'start';
  var ttsPaused = false;

  // === TTS ===
  function isTTS(str) { return typeof str === 'string' && str.indexOf('tts:') === 0; }
  function getTTSText(str) { return str.slice(4); }

  function speakText(text, callback) {
    if (!('speechSynthesis' in window)) { if (callback) callback(); return; }
    window.speechSynthesis.cancel();
    ttsPaused = false;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'pt-BR'; u.rate = 0.9;
    var voices = window.speechSynthesis.getVoices();
    var ptV = voices.find(function(v) { return v.lang.indexOf('pt') === 0; });
    if (ptV) u.voice = ptV;
    if (callback) u.onend = callback;
    window.speechSynthesis.speak(u);
  }

  function stopSpeech() {
    ttsPaused = false;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  function togglePauseSpeech() {
    if (!('speechSynthesis' in window)) return;
    if (window.speechSynthesis.speaking) {
      if (ttsPaused) {
        window.speechSynthesis.resume();
        ttsPaused = false;
        updatePauseIndicator(false);
      } else {
        window.speechSynthesis.pause();
        ttsPaused = true;
        updatePauseIndicator(true);
      }
    }
  }

  function updatePauseIndicator(paused) {
    var el = root.querySelector('.tts-pause-indicator');
    if (el) {
      el.textContent = paused ? '\\u23f8 Leitura pausada (W para retomar)' : '';
      el.style.display = paused ? 'block' : 'none';
    }
  }

  // === SOUND EFFECTS via Web Audio API ===
  function getAudioCtx() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    return audioCtx;
  }

  function playCorrectSound() {
    var ctx = getAudioCtx();
    if (!ctx) return;
    // Two ascending tones: happy ding
    var t = ctx.currentTime;
    // Tone 1
    var o1 = ctx.createOscillator();
    var g1 = ctx.createGain();
    o1.type = 'sine'; o1.frequency.value = 523; // C5
    g1.gain.setValueAtTime(0.25, t);
    g1.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
    o1.connect(g1); g1.connect(ctx.destination);
    o1.start(t); o1.stop(t + 0.3);
    // Tone 2
    var o2 = ctx.createOscillator();
    var g2 = ctx.createGain();
    o2.type = 'sine'; o2.frequency.value = 659; // E5
    g2.gain.setValueAtTime(0.25, t + 0.15);
    g2.gain.exponentialRampToValueAtTime(0.01, t + 0.5);
    o2.connect(g2); g2.connect(ctx.destination);
    o2.start(t + 0.15); o2.stop(t + 0.5);
    // Tone 3
    var o3 = ctx.createOscillator();
    var g3 = ctx.createGain();
    o3.type = 'sine'; o3.frequency.value = 784; // G5
    g3.gain.setValueAtTime(0.25, t + 0.3);
    g3.gain.exponentialRampToValueAtTime(0.01, t + 0.6);
    o3.connect(g3); g3.connect(ctx.destination);
    o3.start(t + 0.3); o3.stop(t + 0.6);
  }

  function playWrongSound() {
    var ctx = getAudioCtx();
    if (!ctx) return;
    var t = ctx.currentTime;
    // Low buzz tone
    var o1 = ctx.createOscillator();
    var g1 = ctx.createGain();
    o1.type = 'sawtooth'; o1.frequency.value = 150;
    g1.gain.setValueAtTime(0.2, t);
    g1.gain.exponentialRampToValueAtTime(0.01, t + 0.4);
    o1.connect(g1); g1.connect(ctx.destination);
    o1.start(t); o1.stop(t + 0.4);
    // Second lower tone
    var o2 = ctx.createOscillator();
    var g2 = ctx.createGain();
    o2.type = 'sawtooth'; o2.frequency.value = 110;
    g2.gain.setValueAtTime(0.2, t + 0.15);
    g2.gain.exponentialRampToValueAtTime(0.01, t + 0.5);
    o2.connect(g2); g2.connect(ctx.destination);
    o2.start(t + 0.15); o2.stop(t + 0.5);
  }

  function playTimeoutSound() {
    var ctx = getAudioCtx();
    if (!ctx) return;
    var t = ctx.currentTime;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = 200;
    o.frequency.linearRampToValueAtTime(100, t + 0.5);
    g.gain.setValueAtTime(0.2, t);
    g.gain.exponentialRampToValueAtTime(0.01, t + 0.5);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + 0.5);
  }

  // === TICK TIMER ===
  function playTick() {
    var ctx = getAudioCtx();
    if (!ctx) return;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = 'square'; osc.frequency.value = 800;
    gain.gain.value = 0.15;
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.05);
  }

  function startTickTimer(durationSec) {
    var ctx = getAudioCtx();
    if (!ctx) return;
    var startTime = Date.now();
    function scheduleTick() {
      if (answered) return;
      var elapsed = (Date.now() - startTime) / 1000;
      if (durationSec - elapsed <= 0) {
        startContinuousTone();
        setTimeout(function() { handleTimeUp(); }, 600);
        return;
      }
      playTick();
      var progress = elapsed / durationSec;
      var interval = Math.max(80, 1000 * (1 - progress * progress));
      tickTimeout = setTimeout(scheduleTick, interval);
    }
    tickTimeout = setTimeout(scheduleTick, 800);
  }

  function startContinuousTone() {
    var ctx = getAudioCtx();
    if (!ctx) return;
    continuousOsc = ctx.createOscillator();
    continuousGain = ctx.createGain();
    continuousOsc.type = 'square'; continuousOsc.frequency.value = 900;
    continuousGain.gain.value = 0.2;
    continuousOsc.connect(continuousGain);
    continuousGain.connect(ctx.destination);
    continuousOsc.start();
  }

  function stopTickTimer() {
    if (tickTimeout) { clearTimeout(tickTimeout); tickTimeout = null; }
    if (continuousOsc) { try { continuousOsc.stop(); } catch(e){} continuousOsc = null; }
    continuousGain = null;
  }

  // === IMAGE ANIMATION ===
  function startImageAnimation(durationSec) {
    var img = root.querySelector('.asset-image');
    if (!img) return;
    img.style.animation = 'slideLeftToRight ' + durationSec + 's linear forwards';
    var startTime = Date.now();
    function check() {
      if (answered) return;
      if ((Date.now() - startTime) / 1000 >= durationSec) { handleTimeUp(); return; }
      animationFrame = requestAnimationFrame(check);
    }
    animationFrame = requestAnimationFrame(check);
  }

  function stopImageAnimation() {
    if (animationFrame) { cancelAnimationFrame(animationFrame); animationFrame = null; }
    var img = root.querySelector('.asset-image');
    if (img) img.style.animationPlayState = 'paused';
  }

  function startVisualTimerBar(durationSec) {
    var bar = root.querySelector('.timer-fill');
    if (!bar) return;
    bar.style.transition = 'width ' + durationSec + 's linear';
    bar.offsetWidth;
    bar.style.width = '0%';
  }

  // === KEYBOARD ===
  document.addEventListener('keydown', function(e) {
    var key = e.key;

    // W key: pause/resume TTS (works in any screen)
    if (key === 'w' || key === 'W') {
      e.preventDefault();
      togglePauseSpeech();
      return;
    }

    if (gameScreen === 'start') {
      if (key === ' ' || key === 'Enter') {
        e.preventDefault();
        var btn = root.querySelector('.btn-start');
        if (btn) btn.click();
      }
      return;
    }

    if (gameScreen === 'result') {
      if (key === ' ' || key === 'Enter') {
        e.preventDefault();
        var btn = root.querySelector('.btn-start');
        if (btn) btn.click();
      }
      return;
    }

    if (gameScreen === 'answered') {
      if (key === ' ' || key === 'Enter' || key === 'ArrowDown') {
        e.preventDefault();
        clearAutoAdvance();
        advanceToNext();
      }
      return;
    }

    // question screen
    if (answered) return;
    var btns = root.querySelectorAll('.option-btn');
    var count = btns.length;
    if (count === 0) return;

    if (key === 'ArrowDown') {
      e.preventDefault();
      focusedOption = (focusedOption + 1) % count;
      updateFocusHighlight(btns);
    } else if (key === 'ArrowUp') {
      e.preventDefault();
      focusedOption = (focusedOption - 1 + count) % count;
      updateFocusHighlight(btns);
    } else if (key === ' ' || key === 'Enter') {
      e.preventDefault();
      if (focusedOption >= 0 && focusedOption < count) {
        window.__selectAnswer(focusedOption);
      }
    } else if (key === 'ArrowRight') {
      e.preventDefault();
      speakCurrentContext();
    }
  });

  function updateFocusHighlight(btns) {
    for (var i = 0; i < btns.length; i++) btns[i].classList.remove('kbd-focus');
    if (focusedOption >= 0 && focusedOption < btns.length) {
      btns[focusedOption].classList.add('kbd-focus');
      btns[focusedOption].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      // In audio (dark) mode, auto-read the focused option
      if (data.type === 'audio') {
        var q = data.questions[currentIndex];
        var opt = q.options[focusedOption];
        var label = ['A','B','C','D'][focusedOption];
        if (q.optionType === 'text') {
          speakText(label + ': ' + opt.value);
        } else if (opt.audioDescription) {
          speakText(label + ': ' + opt.audioDescription);
        } else {
          speakText('Alternativa ' + label);
        }
      }
    }
  }

  // Arrow Right: read focused option AD/text, or main image AD
  function speakCurrentContext() {
    var q = data.questions[currentIndex];

    if (focusedOption >= 0 && focusedOption < q.options.length) {
      var opt = q.options[focusedOption];
      // Image option with audio description
      if (q.optionType === 'image' && opt.audioDescription) {
        speakText(opt.audioDescription);
        return;
      }
      // Text option: read text
      if (q.optionType === 'text') {
        speakText(opt.value);
        return;
      }
      // Image option without AD
      speakText('Alternativa ' + opt.label + '. Sem audiodescri\\u00e7\\u00e3o.');
      return;
    }

    // No option focused: main asset
    if (data.type === 'visual') {
      if (q.audioDescription) {
        speakText(q.audioDescription);
      } else {
        speakText('Nenhuma audiodescri\\u00e7\\u00e3o dispon\\u00edvel.');
      }
    } else {
      if (isTTS(q.assetData)) {
        speakText(getTTSText(q.assetData));
      } else {
        speakText('Pressione o bot\\u00e3o ouvir para reproduzir o \\u00e1udio.');
      }
    }
  }

  // === AUTO-ADVANCE ===
  function clearAutoAdvance() {
    if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
  }

  function scheduleAutoAdvance() {
    clearAutoAdvance();
    autoAdvanceTimer = setTimeout(function() {
      if (gameScreen === 'answered') advanceToNext();
    }, 2000);
  }

  function advanceToNext() {
    clearAutoAdvance();
    stopSpeech();
    currentIndex++;
    if (currentIndex < total) renderQuestion();
    else renderResult();
  }

  // === TIME UP ===
  function handleTimeUp() {
    if (answered) return;
    answered = true;
    gameScreen = 'answered';
    stopSpeech();
    stopTickTimer();
    stopImageAnimation();
    playTimeoutSound();

    // Remove dark mode to reveal feedback
    var gc = root.querySelector('.game-container');
    if (gc) gc.classList.remove('dark-mode');

    var q = data.questions[currentIndex];
    var btns = root.querySelectorAll('.option-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].disabled = true;
      btns[i].classList.remove('kbd-focus');
      if (i === q.correctAnswer) btns[i].classList.add('correct');
    }

    var feedback = document.createElement('div');
    feedback.className = 'feedback feedback-timeout';
    feedback.textContent = 'Tempo esgotado! A alternativa correta era ' + ['A','B','C','D'][q.correctAnswer] + '.';
    root.querySelector('.game-container').appendChild(feedback);

    showNextHint();
    scheduleAutoAdvance();
  }

  // === SCREENS ===

  function renderStart() {
    gameScreen = 'start';
    focusedOption = -1;
    clearAutoAdvance();
    root.innerHTML =
      '<div class="start-screen">' +
        '<h1>' + escapeHtml(data.name) + '</h1>' +
        '<p class="game-mode">Modo: <strong>' + (data.type === 'visual' ? 'Jogar Vendo' : 'Jogar Ouvindo') + '</strong></p>' +
        '<p class="question-count">' + total + ' quest' + (total === 1 ? '\\u00e3o' : '\\u00f5es') + '</p>' +
        (timerSeconds > 0 ? '<p class="timer-info">\\u23f1 ' + timerSeconds + ' segundos por quest\\u00e3o</p>' : '') +
        '<button class="btn-start" onclick="window.__startGame()">Iniciar Jogo</button>' +
        '<div class="kb-hint">\\u2328 <strong>Espa\\u00e7o</strong> para iniciar &nbsp;|&nbsp; <strong>W</strong> pausa/retoma leitura</div>' +
      '</div>';
  }

  window.__startGame = function() {
    currentIndex = 0; score = 0;
    stopSpeech(); stopTickTimer(); clearAutoAdvance();
    renderQuestion();
  };

  function renderQuestion() {
    answered = false;
    gameScreen = 'question';
    focusedOption = -1;
    clearAutoAdvance();
    stopSpeech();
    stopTickTimer();
    if (animationFrame) { cancelAnimationFrame(animationFrame); animationFrame = null; }

    var q = data.questions[currentIndex];
    var hasAD = q.audioDescription && q.audioDescription.length > 0;
    var isAudioMode = data.type === 'audio';
    var html = '<div class="game-container' + (isAudioMode ? ' dark-mode' : '') + '">';
    html += '<div class="progress-bar"><div class="progress-fill" style="width:' + ((currentIndex / total) * 100) + '%"></div></div>';
    html += '<div class="question-header">Quest\\u00e3o ' + (currentIndex + 1) + ' de ' + total + '</div>';

    if (timerSeconds > 0) {
      html += '<div class="timer-bar"><div class="timer-fill" style="width:100%"></div></div>';
    }

    if (data.type === 'visual') {
      html += '<div class="asset-container' + (timerSeconds > 0 ? ' asset-container-animated' : '') + '">';
      html += '<img src="' + q.assetData + '" alt="' + (hasAD ? escapeHtml(q.audioDescription) : 'Imagem da quest\\u00e3o') + '" class="asset-image" />';
      if (hasAD) {
        html += '<button class="btn-audio-desc" onclick="window.__speakAudioDesc()" title="Ouvir audiodescri\\u00e7\\u00e3o">\\ud83d\\udd0a Audiodescri\\u00e7\\u00e3o</button>';
      }
      html += '<div class="tts-pause-indicator" style="display:none"></div>';
      html += '</div>';
    } else {
      if (isTTS(q.assetData)) {
        var ttsText = getTTSText(q.assetData);
        html += '<div class="asset-container"><div class="tts-wrapper">';
        html += '<p class="tts-text">"' + escapeHtml(ttsText) + '"</p>';
        html += '<button class="btn-listen" onclick="window.__speakAsset()">\\ud83d\\udd0a Ouvir</button>';
        html += '<div class="tts-pause-indicator" style="display:none"></div>';
        html += '</div></div>';
      } else {
        html += '<div class="asset-container"><div class="audio-wrapper"><p class="audio-label">Ou\\u00e7a o \\u00e1udio:</p><audio controls src="' + q.assetData + '"></audio>';
        html += '<div class="tts-pause-indicator" style="display:none"></div>';
        html += '</div></div>';
      }
    }

    html += '<div class="options">';
    var labels = ['A', 'B', 'C', 'D'];
    for (var i = 0; i < q.options.length; i++) {
      var opt = q.options[i];
      var hasOptAD = opt.audioDescription && opt.audioDescription.length > 0;
      if (q.optionType === 'image') {
        html += '<button class="option-btn option-image-btn" data-index="' + i + '" onclick="window.__selectAnswer(' + i + ')">';
        html += '<span class="option-label">' + labels[i] + '</span>';
        html += '<img src="' + opt.value + '" alt="' + (hasOptAD ? escapeHtml(opt.audioDescription) : 'Op\\u00e7\\u00e3o ' + labels[i]) + '" class="option-img" />';
        if (hasOptAD) {
          html += '<span class="option-ad-badge" title="Tem audiodescri\\u00e7\\u00e3o (\\u2192)">AD</span>';
        }
        html += '</button>';
      } else {
        html += '<button class="option-btn" data-index="' + i + '" onclick="window.__selectAnswer(' + i + ')">';
        html += '<span class="option-label">' + labels[i] + '</span>';
        html += '<span class="option-text">' + escapeHtml(opt.value) + '</span>';
        if (q.optionsReadAloud) {
          html += '<span class="btn-speak-opt" onclick="event.stopPropagation(); window.__speakOption(' + i + ')" title="Ouvir alternativa">\\ud83d\\udd0a</span>';
        }
        html += '</button>';
      }
    }
    html += '</div>';

    // Keyboard hints
    html += '<div class="kb-hint">\\u2328 \\u2191\\u2193 navegar &nbsp;|&nbsp; Espa\\u00e7o = selecionar &nbsp;|&nbsp; \\u2192 ouvir descri\\u00e7\\u00e3o &nbsp;|&nbsp; <strong>W</strong> pausar leitura</div>';

    html += '</div>';
    root.innerHTML = html;

    // Auto-speak audio description when image appears (visual mode)
    if (data.type === 'visual' && hasAD) {
      setTimeout(function() {
        if (!answered) speakText(q.audioDescription);
      }, 500);
    }

    // Auto-speak TTS asset in audio mode
    if (data.type === 'audio' && isTTS(q.assetData)) {
      setTimeout(function() { speakText(getTTSText(q.assetData)); }, 400);
    }

    // Start timer
    if (timerSeconds > 0) {
      var timerDelay = (data.type === 'visual' && hasAD) ? 2000 : 500;
      setTimeout(function() {
        if (answered) return;
        startVisualTimerBar(timerSeconds);
        if (data.type === 'visual') startImageAnimation(timerSeconds);
        else startTickTimer(timerSeconds);
      }, timerDelay);
    }
  }

  window.__speakAsset = function() {
    var q = data.questions[currentIndex];
    if (isTTS(q.assetData)) speakText(getTTSText(q.assetData));
  };

  window.__speakAudioDesc = function() {
    var q = data.questions[currentIndex];
    if (q.audioDescription) speakText(q.audioDescription);
  };

  window.__speakOption = function(index) {
    var q = data.questions[currentIndex];
    if (q.options[index]) speakText(q.options[index].value);
  };

  function showNextHint() {
    var gc = root.querySelector('.game-container');
    if (!gc) return;
    var hint = document.createElement('div');
    hint.className = 'kb-hint kb-hint-advance';
    hint.innerHTML = 'Pr\\u00f3xima em 2s &mdash; <strong>Espa\\u00e7o</strong> / <strong>\\u2193</strong> para avan\\u00e7ar';
    gc.appendChild(hint);
  }

  window.__selectAnswer = function(index) {
    if (answered) return;
    answered = true;
    gameScreen = 'answered';
    stopSpeech();
    stopTickTimer();
    stopImageAnimation();

    // Remove dark mode to reveal feedback
    var gc = root.querySelector('.game-container');
    if (gc) gc.classList.remove('dark-mode');

    var q = data.questions[currentIndex];
    var correct = q.correctAnswer === index;
    if (correct) { score++; playCorrectSound(); }
    else { playWrongSound(); }

    var btns = root.querySelectorAll('.option-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].disabled = true;
      btns[i].classList.remove('kbd-focus');
      if (i === q.correctAnswer) btns[i].classList.add('correct');
      else if (i === index && !correct) btns[i].classList.add('wrong');
    }

    var timerFill = root.querySelector('.timer-fill');
    if (timerFill) {
      var cw = window.getComputedStyle(timerFill).width;
      timerFill.style.transition = 'none';
      timerFill.style.width = cw;
    }

    var feedback = document.createElement('div');
    feedback.className = 'feedback ' + (correct ? 'feedback-correct' : 'feedback-wrong');
    feedback.textContent = correct ? 'Parab\\u00e9ns, voc\\u00ea acertou!' : 'Resposta incorreta. A correta era ' + ['A','B','C','D'][q.correctAnswer] + '.';
    root.querySelector('.game-container').appendChild(feedback);

    showNextHint();
    scheduleAutoAdvance();
  };

  function renderResult() {
    gameScreen = 'result';
    focusedOption = -1;
    clearAutoAdvance();
    stopSpeech();
    stopTickTimer();
    var pct = Math.round((score / total) * 100);
    var emoji = pct >= 70 ? '\\ud83c\\udf89' : pct >= 40 ? '\\ud83d\\ude0a' : '\\ud83d\\udcaa';
    root.innerHTML =
      '<div class="result-screen">' +
        '<h2>Resultado Final</h2>' +
        '<div class="score-circle"><span class="score-number">' + score + '/' + total + '</span><span class="score-pct">' + pct + '%</span></div>' +
        '<p class="score-message">' + emoji + ' Voc\\u00ea acertou ' + score + ' de ' + total + ' quest' + (total === 1 ? '\\u00e3o' : '\\u00f5es') + '.</p>' +
        '<button class="btn-start" onclick="window.__startGame()">Jogar Novamente</button>' +
        '<div class="kb-hint">\\u2328 <strong>Espa\\u00e7o</strong> para jogar novamente</div>' +
      '</div>';
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = function() {};
    window.speechSynthesis.getVoices();
  }

  renderStart();
})();
`
}

export function getGameStyles(): string {
  return `
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: 'Roboto', 'Source Sans 3', 'Segoe UI', system-ui, -apple-system, sans-serif;
  background: #f1f5f9; color: #1e293b;
  display: flex; justify-content: center; align-items: flex-start;
  min-height: 100vh; padding: 20px;
}
#game-root { max-width: 700px; width: 100%; }

.start-screen, .result-screen {
  text-align: center; padding: 60px 20px;
  background: #fff; border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.08);
}
.start-screen h1 { font-size: 2em; margin-bottom: 12px; color: #0088bf; }
.game-mode { font-size: 1.1em; color: #64748b; margin-bottom: 8px; }
.question-count { color: #94a3b8; margin-bottom: 12px; }
.timer-info { color: #f48120; font-weight: 600; margin-bottom: 28px; font-size: 0.95em; }
.btn-start {
  background: #f48120; color: #fff; border: none; padding: 14px 40px;
  font-size: 1.1em; border-radius: 10px; cursor: pointer;
  transition: background 0.2s; box-shadow: 0px 4px 0px #c66d1b;
}
.btn-start:hover { background: #e0741a; }
.btn-start:focus-visible { outline: 3px solid rgba(0,136,191,0.5); outline-offset: 3px; }

.game-container {
  background: #fff; border-radius: 16px; padding: 24px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.08);
}
/* Dark mode for audio quiz */
.game-container.dark-mode {
  background: #0a0a0a; color: #0a0a0a;
  transition: background 0.4s ease;
}
.game-container.dark-mode .progress-bar,
.game-container.dark-mode .question-header,
.game-container.dark-mode .timer-bar,
.game-container.dark-mode .asset-container,
.game-container.dark-mode .tts-text,
.game-container.dark-mode .btn-listen,
.game-container.dark-mode .btn-audio-desc,
.game-container.dark-mode .audio-wrapper,
.game-container.dark-mode .audio-label,
.game-container.dark-mode audio,
.game-container.dark-mode .option-text,
.game-container.dark-mode .option-img,
.game-container.dark-mode .option-ad-badge,
.game-container.dark-mode .btn-speak-opt {
  visibility: hidden;
}
.game-container.dark-mode .options { gap: 8px; }
.game-container.dark-mode .option-btn {
  background: #1a1a1a; border-color: #333; color: #0a0a0a;
  min-height: 52px;
}
.game-container.dark-mode .option-btn.kbd-focus {
  background: #1e3a5f; border-color: #0088bf;
  outline-color: rgba(0,136,191,0.5);
}
.game-container.dark-mode .option-label {
  background: #333; color: #888;
}
.game-container.dark-mode .kbd-focus .option-label {
  background: #0088bf; color: #fff;
}
.game-container.dark-mode .kb-hint {
  background: #111; border-color: #333; color: #555;
}
.game-container.dark-mode .kb-hint strong { color: #777; }
.game-container.dark-mode .tts-pause-indicator {
  color: #f48120; background: #1a1200;
}

.progress-bar {
  height: 6px; background: #e2e8f0; border-radius: 3px;
  margin-bottom: 16px; overflow: hidden;
}
.progress-fill { height: 100%; background: #0088bf; border-radius: 3px; transition: width 0.3s; }
.question-header { font-size: 0.9em; color: #94a3b8; margin-bottom: 12px; text-align: center; }

.timer-bar {
  height: 8px; background: #fee2e2; border-radius: 4px;
  margin-bottom: 20px; overflow: hidden;
}
.timer-fill {
  height: 100%; background: linear-gradient(90deg, #ef4444, #f48120, #22c55e);
  border-radius: 4px; width: 100%;
}

.asset-container { text-align: center; margin-bottom: 24px; position: relative; }
.asset-container-animated { overflow: hidden; }
.asset-image { max-width: 100%; max-height: 350px; border-radius: 12px; object-fit: contain; }

.asset-container-animated .asset-image {
  position: relative; max-width: 60%;
  animation-timing-function: linear; animation-fill-mode: forwards;
}

@keyframes slideLeftToRight {
  0% { transform: translateX(-80%); }
  100% { transform: translateX(80%); }
}

.btn-audio-desc {
  display: inline-block; margin-top: 10px;
  background: #e0f2fe; color: #0088bf; border: 1px solid #bae6fd;
  padding: 6px 16px; font-size: 0.85em; border-radius: 8px;
  cursor: pointer; transition: background 0.2s;
}
.btn-audio-desc:hover { background: #bae6fd; }

.tts-pause-indicator {
  margin-top: 8px; padding: 4px 12px;
  font-size: 0.8em; color: #f48120; font-weight: 600;
  background: #fff7ed; border-radius: 6px; display: inline-block;
}

.audio-wrapper { padding: 20px; }
.audio-label { margin-bottom: 12px; color: #64748b; }
audio { width: 100%; max-width: 400px; }

.tts-wrapper { padding: 20px; text-align: center; }
.tts-text {
  font-size: 1.2em; color: #0088bf; font-style: italic; margin-bottom: 16px;
  padding: 16px; background: #f0f9ff; border-radius: 12px; line-height: 1.5;
}
.btn-listen {
  background: #0088bf; color: #fff; border: none; padding: 10px 24px;
  font-size: 1em; border-radius: 8px; cursor: pointer; transition: background 0.2s;
}
.btn-listen:hover { background: #006d99; }

.options { display: flex; flex-direction: column; gap: 10px; }
.option-btn {
  display: flex; align-items: center; gap: 12px; position: relative;
  background: #f8fafc; border: 2px solid #e2e8f0; border-radius: 10px;
  padding: 14px 18px; cursor: pointer; text-align: left;
  font-size: 1em; transition: all 0.15s; width: 100%;
}
.option-btn:hover:not(:disabled) { border-color: #0088bf; background: #f0f9ff; }
.option-btn.kbd-focus:not(:disabled) {
  border-color: #0088bf; background: #e0f2fe;
  outline: 3px solid rgba(0,136,191,0.4); outline-offset: 2px;
  box-shadow: 0 0 0 1px #0088bf;
}
.option-btn:disabled { cursor: default; opacity: 0.85; }
.option-btn.correct { border-color: #22c55e; background: #f0fdf4; }
.option-btn.wrong { border-color: #ef4444; background: #fef2f2; }

.option-label {
  display: flex; align-items: center; justify-content: center;
  width: 32px; height: 32px; min-width: 32px;
  background: #e2e8f0; border-radius: 50%; font-weight: 700; color: #475569;
  font-size: 0.85em;
}
.kbd-focus .option-label { background: #0088bf; color: #fff; }
.correct .option-label { background: #22c55e; color: #fff; }
.wrong .option-label { background: #ef4444; color: #fff; }
.option-text { flex: 1; }
.option-image-btn { flex-direction: column; align-items: center; }
.option-img { max-width: 150px; max-height: 120px; border-radius: 8px; object-fit: contain; }

.option-ad-badge {
  position: absolute; top: 6px; right: 8px;
  background: #e0f2fe; color: #0088bf; font-size: 0.65em;
  font-weight: 700; padding: 2px 6px; border-radius: 4px;
  border: 1px solid #bae6fd;
}

.btn-speak-opt {
  cursor: pointer; font-size: 1.1em; opacity: 0.5; transition: opacity 0.2s; padding: 4px;
}
.btn-speak-opt:hover { opacity: 1; }

.feedback {
  text-align: center; padding: 14px; margin-top: 16px; border-radius: 10px;
  font-weight: 600; font-size: 0.95em;
}
.feedback-correct { background: #f0fdf4; color: #166534; }
.feedback-wrong { background: #fef2f2; color: #991b1b; }
.feedback-timeout { background: #fff7ed; color: #9a3412; border: 1px solid #fed7aa; }

.kb-hint {
  text-align: center; margin-top: 18px; padding: 8px 12px;
  font-size: 0.78em; color: #94a3b8; background: #f8fafc;
  border-radius: 8px; border: 1px solid #e2e8f0;
}
.kb-hint strong { color: #64748b; }
.kb-hint-advance { animation: fadeInHint 0.3s ease; }

@keyframes fadeInHint {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

.btn-next {
  display: block; margin: 16px auto 0; background: #0088bf; color: #fff;
  border: none; padding: 12px 32px; font-size: 1em; border-radius: 10px;
  cursor: pointer; transition: background 0.2s;
}
.btn-next:hover { background: #006d99; }

.result-screen h2 { font-size: 1.6em; margin-bottom: 24px; color: #0088bf; }
.score-circle {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  width: 140px; height: 140px; margin: 0 auto 20px;
  border-radius: 50%; background: #fff7ed; border: 4px solid #f48120;
}
.score-number { font-size: 2em; font-weight: 700; color: #f48120; }
.score-pct { font-size: 0.9em; color: #94a3b8; }
.score-message { color: #475569; margin-bottom: 28px; font-size: 1.1em; }

@media (max-width: 500px) {
  body { padding: 10px; }
  .game-container, .start-screen, .result-screen { padding: 16px; }
  .start-screen h1 { font-size: 1.5em; }
  .asset-image { max-height: 220px; }
  .option-btn { padding: 10px 14px; font-size: 0.9em; }
  .kb-hint { font-size: 0.7em; padding: 6px 8px; }
}
`
}
