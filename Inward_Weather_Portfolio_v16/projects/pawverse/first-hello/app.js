/* First-launch questionnaire. The guide rig and bubble art are reused.
   analyseCatPhoto stays null until a server function exists. No model key here. */
(function () {
  if (window.meowDesktop) {
    document.body.classList.add('desktop');
    let overBubble = false;
    window.addEventListener('mousemove', function (event) {
      const hit = document.elementFromPoint(event.clientX, event.clientY);
      const over = !!(hit && hit.closest && hit.closest('#bubble'));
      if (over === overBubble) return;
      overBubble = over;
      window.meowDesktop.hover(over);
    });
  }
  const KEY = 'meow-onboarding-v1';
  const SPRITE_ROOT = './cat-library/';
  const P = window.MeowProfile;
  const bubble = document.getElementById('bubble');
  const content = document.getElementById('content');
  const scroller = document.getElementById('scroll');
  const actions = document.getElementById('actions');
  const skin = document.getElementById('skin');
  const resident = document.getElementById('resident');
  const guideCanvas = document.getElementById('guide');
  const bubbleImage = new Image();
  let bubbleReady = false;
  bubbleImage.onload = function () { bubbleReady = true; fitBubble(); };
  bubbleImage.src = './assets/bubble_multi.png';

  const memory = { lead: '', error: '', photoUrl: '', resumeStep: '', leaving: false, run: 0 };
  /* Almost New：NPC 出现后一直放到点下 Yes, that's [Name]。退出时再慢慢淡掉。 */
  const score = document.getElementById('score');
  let scoreWant = false;
  let scorePlaying = false;
  let scoreFade = 0;
  let scoreGen = 0;
  let scoreUnlock = false;
  score.volume = 0;

  function guideScoreOn() {
    if (state.status === 'complete' || memory.leaving) return false;
    const step = state.step;
    return step !== 'found' && step !== 'done' && step !== 'away' && step !== 'shared';
  }

  function fadeScore(target, done, ms) {
    if (scoreFade) cancelAnimationFrame(scoreFade);
    const from = score.volume;
    const dur = ms || 1100;
    const t0 = performance.now();
    function tick(now) {
      const u = Math.min(1, (now - t0) / dur);
      const shaped = dur > 2000 ? u * u * (3 - 2 * u) : u;
      score.volume = from + (target - from) * shaped;
      if (u < 1) scoreFade = requestAnimationFrame(tick);
      else {
        scoreFade = 0;
        score.volume = target;
        if (done) done();
      }
    }
    scoreFade = requestAnimationFrame(tick);
  }

  function armScoreUnlock() {
    if (scoreUnlock) return;
    scoreUnlock = true;
    function unlock() {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      scoreUnlock = false;
      syncScore();
    }
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
  }

  function syncScore() {
    const want = guideScoreOn();
    const quiet = score.paused || score.volume < 0.05;
    if (want && scoreWant && scorePlaying && !quiet) return;
    if (!want && !scoreWant && quiet) return;
    scoreWant = want;
    const gen = ++scoreGen;
    if (!want) {
      fadeScore(0, function () {
        if (gen !== scoreGen) return;
        score.pause();
        scorePlaying = false;
      }, 4200);
      return;
    }
    const pending = score.play();
    const begun = function () {
      if (gen !== scoreGen) return;
      scorePlaying = true;
      fadeScore(0.62, null, 1100);
    };
    if (pending && pending.then) pending.then(begun).catch(function () {
      if (gen !== scoreGen) return;
      scorePlaying = false;
      scoreWant = false;
      armScoreUnlock();
    });
    else begun();
  }
  let state = P.blank();
  let guide = null;
  const sheets = { idle: null, blink: null, stretch: null, failed: false };
  let residentMode = 'idle';
  let residentFrame = 0;
  let residentAcc = 0;
  let residentClock = 0;
  let residentBlinks = 0;
  let residentId = '';
  let residentOn = false;

  function say(text) {
    return String(text).split('[Name]').join(state.name || 'them');
  }

  function read() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      if (!data || data.version !== '1.2') return null;
      return data;
    } catch (error) {
      return null;
    }
  }

  function save() {
    const copy = JSON.parse(JSON.stringify(state));
    localStorage.setItem(KEY, JSON.stringify(copy));
  }

  function freshIfAsked() {
    if (location.search.indexOf('fresh=1') === -1) return;
    localStorage.removeItem(KEY);
    history.replaceState(null, '', location.pathname);
  }

  function stable(step) {
    if (step === 'recognise' || step === 'photo') return 'photo';
    if (step === 'lookup') return 'q13';
    if (step === 'resume' || !step) return 'q0';
    return step;
  }

  function loadState() {
    freshIfAsked();
    const saved = read();
    if (!saved) {
      state = P.blank();
      state.id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now());
      save();
      return;
    }
    state = saved;
    state.appearance = Object.assign(P.blank().appearance, state.appearance || {});
    if (state.gender == null) state.gender = '';
    if (state.genderNext == null) state.genderNext = '';
    if (state.step === 'manual-ears') {
      state.step = state.assetId ? 'done' : 'manual-nose';
      if (state.assetId) state.status = 'complete';
      memory.lead = '';
      save();
    }
    let stayHere = false;
    if (state.step === 'several' || state.step === 'approx') {
      state.assetId = 'cat02';
      state.assetExact = false;
      state.step = 'q14';
      memory.lead = '';
      stayHere = true;
      save();
    }
    if (!state.gender && state.status !== 'complete' && state.step === 'q14') {
      state.genderNext = 'q14';
      state.step = 'gender';
      memory.lead = '';
      stayHere = true;
      save();
    }
    if (state.status === 'complete') return;
    if (!stayHere && (state.step !== 'q0' || state.name)) {
      memory.resumeStep = stable(state.step);
      state.step = 'resume';
    }
  }

  function go(step, lead) {
    state.step = step;
    state.editing = '';
    memory.lead = lead || '';
    memory.error = '';
    save();
    render();
  }

  function skipLead() {
    memory.skipFlip = !memory.skipFlip;
    return memory.skipFlip ? 'No problem!' : "That's okay!";
  }

  function drawBubble() {
    const ctx = skin.getContext('2d');
    const w = content.offsetWidth;
    const h = content.offsetHeight;
    const bleed = 44;
    skin.width = w + bleed;
    skin.height = h;
    skin.style.width = (w + bleed) + 'px';
    skin.style.height = h + 'px';
    skin.style.left = (-bleed) + 'px';
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, skin.width, skin.height);
    if (!bubbleReady || w < 40 || h < 80) return;
    const B = 10;
    const S = 10;
    const ox = bleed;
    ctx.save();
    ctx.translate(ox, 0);
    ctx.fillStyle = '#fff';
    ctx.fillRect(B, B + S, w - B * 2, h - (B + S) * 2);
    ctx.fillRect(S + B, B, w - (S + B) * 2, S);
    ctx.fillRect(S + B, h - B - S, w - (S + B) * 2, S);
    ctx.fillStyle = '#000';
    ctx.fillRect(S, 0, w - S * 2, B);
    ctx.fillRect(S, h - B, w - S * 2, B);
    ctx.fillRect(S, B, B, S);
    ctx.fillRect(w - S - B, B, B, S);
    ctx.fillRect(S, h - B - S, B, S);
    ctx.fillRect(w - S - B, h - B - S, B, S);
    ctx.fillRect(0, B + S, B, h - (B + S) * 2);
    ctx.fillRect(w - B, B + S, B, h - (B + S) * 2);
    const tailTop = Math.max(B + S, Math.min(h - (B + S) - 40, 36));
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, tailTop, B, 40);
    ctx.fillRect(-20, tailTop + 10, 20, 20);
    ctx.fillRect(-30, tailTop + 15, 10, 10);
    ctx.fillStyle = '#000';
    ctx.fillRect(-20, tailTop, 20, 10);
    ctx.fillRect(-20, tailTop + 30, 20, 10);
    ctx.fillRect(-30, tailTop + 5, 10, 10);
    ctx.fillRect(-30, tailTop + 25, 10, 10);
    ctx.fillRect(-40, tailTop + 15, 10, 10);
    ctx.restore();
  }

  let bubblePos = null;
  let bubbleDrag = null;

  function parkX() {
    const rect = bubble.getBoundingClientRect();
    const left = rect.width ? rect.left : window.innerWidth / 2;
    return Math.max(150, left - 210);
  }

  function placeBubble(left, top) {
    const width = 420;
    const height = Math.max(160, bubble.offsetHeight || 320);
    const maxLeft = Math.max(280, window.innerWidth - width - 16);
    const maxTop = Math.max(16, window.innerHeight - Math.min(height, window.innerHeight - 32) - 16);
    const x = Math.max(280, Math.min(maxLeft, left));
    const y = Math.max(16, Math.min(maxTop, top));
    bubble.style.left = x + 'px';
    bubble.style.top = y + 'px';
    bubblePos = { x: x, y: y };
  }

  function centerBubble() {
    const height = bubble.offsetHeight || 320;
    placeBubble((window.innerWidth - 420) / 2, (window.innerHeight - height) / 2);
  }

  function placeResident(spot) {
    if (!spot) return;
    resident.style.right = 'auto';
    resident.style.bottom = 'auto';
    resident.style.left = Math.round(spot.x - 80) + 'px';
    resident.style.top = Math.round(spot.y - 80) + 'px';
  }

  function fitBubble() {
    if (bubble.hidden) return;
    drawBubble();
    if (!bubblePos) centerBubble();
    else placeBubble(bubblePos.x, bubblePos.y);
    if (guide && state.step !== 'q14' && state.step !== 'found' && state.status !== 'complete') guide.relocate(parkX());
  }

  bubble.addEventListener('pointerdown', function (event) {
    if (event.target.closest('button, input, textarea, label')) return;
    bubbleDrag = {
      dx: event.clientX - bubble.offsetLeft,
      dy: event.clientY - bubble.offsetTop
    };
    bubble.classList.add('dragging');
    bubble.setPointerCapture(event.pointerId);
  });
  bubble.addEventListener('pointermove', function (event) {
    if (!bubbleDrag) return;
    placeBubble(event.clientX - bubbleDrag.dx, event.clientY - bubbleDrag.dy);
    if (guide && state.step !== 'q14' && state.step !== 'found' && state.status !== 'complete') guide.relocate(parkX());
  });
  function endBubbleDrag() {
    bubbleDrag = null;
    bubble.classList.remove('dragging');
  }
  bubble.addEventListener('pointerup', endBubbleDrag);
  bubble.addEventListener('pointercancel', endBubbleDrag);

  function clearContent() {
    scroller.replaceChildren();
    actions.replaceChildren();
  }

  function actionBox() {
    const box = document.createElement('div');
    box.className = 'choices';
    actions.appendChild(box);
    return box;
  }

  function addText(className, text) {
    const p = document.createElement('p');
    if (className) p.className = className;
    p.textContent = text;
    scroller.appendChild(p);
    return p;
  }

  function choiceBox() {
    const box = document.createElement('div');
    box.className = 'choices';
    scroller.appendChild(box);
    return box;
  }

  const clickSound = document.getElementById('click');

  /* 每个按钮按下时播一次短点击声。 */
  function playClick() {
    const clip = new Audio(clickSound.currentSrc || clickSound.src);
    clip.volume = 1;
    const pending = clip.play();
    if (pending && pending.catch) pending.catch(function () {});
  }

  function button(box, label, onClick, pressed) {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = label;
    if (pressed) el.setAttribute('aria-pressed', 'true');
    el.addEventListener('click', function () {
      playClick();
      onClick();
    });
    box.appendChild(el);
    return el;
  }

  function showPhoto() {
    if (!memory.photoUrl) return;
    const img = document.createElement('img');
    img.className = 'photo';
    img.alt = 'Chosen photo';
    img.src = memory.photoUrl;
    scroller.appendChild(img);
  }

  function fieldLabel(key) {
    return { breed: 'Breed', coat: 'Coat colour', pattern: 'Coat pattern', eyes: 'Eye colour', nose: 'Nose', build: 'Build' }[key];
  }

  function shown(value) {
    return value ? value : 'Not confirmed';
  }

  function q3Title() {
    const look = state.appearance;
    const eyesOpen = look.eyes == null;
    const coatOpen = look.coat == null || look.pattern == null;
    if (eyesOpen && !coatOpen && look.quality !== 'blurry' && look.lighting !== 'dark') {
      return "I can't quite see their eyes. What colour are they?";
    }
    if (coatOpen && look.eyes) return 'I can see their little face! What about their coat?';
    if (look.breed == null && look.coat && look.pattern && look.eyes && look.build) {
      return "I'm not quite sure about their breed. Do you happen to know?";
    }
    return 'Have I got that right?';
  }

  function setField(key, value) {
    state.appearance[key] = value;
    state.assetId = '';
    state.assetExact = false;
    memory.lead = value == null ? skipLead() : 'Ah, got it!';
    state.editing = '';
    save();
    render();
  }

  function paintSummary() {
    if (memory.lead) addText('', memory.lead);
    addText('', say(q3Title()));
    if (state.simulation && state.hadPhoto) addText('note', 'Sample result, not from your photo.');
    if (state.hadPhoto && !memory.photoUrl) addText('note', 'The photo itself was not saved.');
    showPhoto();
    const box = choiceBox();
    ['breed', 'coat', 'pattern', 'eyes', 'nose', 'build'].forEach(function (key) {
      button(box, fieldLabel(key) + ': ' + shown(state.appearance[key]), function () {
        state.editing = key;
        memory.lead = '';
        save();
        render();
      });
    });
    const actionsHere = actionBox();
    button(actionsHere, "Yes, that's right!", function () {
      if (state.revising) beginLookup();
      else go('q4');
    });
    button(actionsHere, 'Let me change something', function () {
      state.editing = 'breed';
      memory.lead = '';
      save();
      render();
    });
  }

  function paintEdit() {
    const key = state.editing;
    addText('', fieldLabel(key));
    const box = choiceBox();
    P.OPTIONS[key].forEach(function (option) {
      button(box, option, function () { setField(key, option); }, state.appearance[key] === option);
    });
    const actionsHere = actionBox();
    button(actionsHere, 'Skip', function () { setField(key, null); });
    button(actionsHere, 'Back', function () {
      state.editing = '';
      memory.lead = '';
      save();
      render();
    });
  }

  function manualTitle(key) {
    if (key === 'breed') return 'Do you happen to know their breed?';
    if (key === 'coat') return "What colour is [Name]'s coat?";
    if (key === 'pattern') return 'What pattern is on their coat?';
    if (key === 'eyes') return 'What colour are their eyes?';
    if (key === 'nose') return 'What colour is the nose?';
    return 'How would you describe their build?';
  }

  function nextManual(key) {
    const order = ['breed', 'coat', 'pattern', 'eyes', 'nose', 'build'];
    const index = order.indexOf(key);
    if (index < order.length - 1) return 'manual-' + order[index + 1];
    return 'q4';
  }

  function paintManual(key) {
    if (memory.lead) addText('', memory.lead);
    addText('', say(manualTitle(key)));
    const box = choiceBox();
    P.OPTIONS[key].forEach(function (option) {
      button(box, option, function () {
        state.appearance[key] = option;
        go(nextManual(key));
      });
    });
    button(actionBox(), 'Skip', function () {
      state.appearance[key] = null;
      go(nextManual(key), skipLead());
    });
  }

  function paintSingle(title, key, next, reaction) {
    if (memory.lead) addText('', memory.lead);
    if (key === 'day') addText('', say('Now, tell me a little more about [Name].'));
    addText('', say(title));
    const box = choiceBox();
    P.OPTIONS[key].forEach(function (option) {
      button(box, option, function () {
        state.answers[key] = option;
        const lead = reaction || '';
        go(next, lead);
      }, state.answers[key] === option);
    });
    button(actionBox(), 'Skip', function () {
      state.answers[key] = '';
      go(next, skipLead());
    });
  }

  function listOf(group) {
    if (group === 'features') return state.appearance.features;
    return state.answers[group];
  }

  function paintMulti(title, group, otherKey, next, reactionFor) {
    if (memory.lead) addText('', memory.lead);
    if (group === 'enjoys') addText('', say('And a few of their favourite things...'));
    addText('', say(title));
    const box = choiceBox();
    const options = group === 'features' ? P.OPTIONS.features : P.OPTIONS[group];
    options.forEach(function (option) {
      const selected = listOf(group).indexOf(option) >= 0;
      button(box, option, function () {
        const list = listOf(group);
        if (option === 'Nothing else') {
          list.splice(0, list.length, 'Nothing else');
          save();
          go(next);
          return;
        } else {
          const nothing = list.indexOf('Nothing else');
          if (nothing >= 0) list.splice(nothing, 1);
          const index = list.indexOf(option);
          if (index >= 0) list.splice(index, 1);
          else list.push(option);
        }
        save();
        render();
      }, selected);
    });
    if (listOf(group).indexOf('Other') >= 0) {
      const input = document.createElement('input');
      input.type = 'text';
      input.value = group === 'features' ? state.appearance.featureOther : state.answers[otherKey];
      input.addEventListener('input', function () {
        if (group === 'features') state.appearance.featureOther = input.value;
        else state.answers[otherKey] = input.value;
        save();
      });
      box.appendChild(input);
    }
    const done = actionBox();
    button(done, "That's all", function () {
      let lead = '';
      if (reactionFor === 'toys' && state.answers.toys.length) lead = 'Oh, fun!';
      if (reactionFor === 'foods' && state.answers.foods.length) lead = 'Yum!';
      if (group === 'places' && state.answers.places.length) lead = 'Got it!';
      go(next, lead);
    });
    button(done, 'Skip', function () {
      listOf(group).splice(0, listOf(group).length);
      if (group === 'features') state.appearance.featureOther = '';
      else if (otherKey) state.answers[otherKey] = '';
      go(next, skipLead());
    });
  }

  function paintIssue() {
    const kind = state.issue;
    const lines = {
      blur: 'This sample is marked blurry. You can choose another, or tell me yourself.',
      dark: 'This sample is marked dark. You can choose another, or tell me yourself.',
      multi: 'This sample has more than one cat.',
      nocat: 'This sample has no cat.',
      network: 'This sample is a failed connection. No service was called.',
      failed: 'This sample is a failed check. No service was called.'
    };
    addText('', say(lines[kind] || lines.failed));
    if (kind === 'multi') addText('note', 'This sample is not a single cat.');
    addText('note', 'Simulation mode. No API is connected, so this is a labeled sample.');
    const box = actionBox();
    if (kind === 'blur' || kind === 'dark') {
      button(box, 'Choose another photo', function () { go('photo'); });
      button(box, 'Use this sample', function () {
        const mocked = P.mockResult(kind === 'blur' ? 'blur' : 'dark');
        P.applyResult(state, mocked.result);
        go('q3');
      });
      return;
    }
    if (kind === 'network' || kind === 'failed') {
      button(box, 'Try again', function () { go('photo'); });
      button(box, "I'll tell you", function () { go('manual-breed'); });
      return;
    }
    button(box, 'Choose another photo', function () { go('photo'); });
    button(box, "I'll tell you", function () { go('manual-breed'); });
  }

  function paintSamples() {
    if (memory.lead) addText('', memory.lead);
    addText('', 'These are labeled samples.');
    addText('note', 'No photo is read. No model is called.');
    showPhoto();
    const file = document.createElement('label');
    file.className = 'file';
    file.textContent = 'Choose a photo';
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.addEventListener('change', function () {
      const chosen = input.files && input.files[0];
      if (!chosen) return;
      if (memory.photoUrl) URL.revokeObjectURL(memory.photoUrl);
      memory.photoUrl = URL.createObjectURL(chosen);
      state.hadPhoto = true;
      save();
      render();
    });
    file.appendChild(input);
    const box = choiceBox();
    box.appendChild(file);
    [
      ['clear', 'Sample: clear photo'],
      ['blur', 'Sample: blurry'],
      ['dark', 'Sample: dark'],
      ['eyes', 'Sample: eyes unclear'],
      ['coat', 'Sample: coat unclear'],
      ['multi', 'Sample: more than one cat'],
      ['nocat', 'Sample: no cat'],
      ['slow', 'Sample: slow reply'],
      ['network', 'Sample: cannot connect'],
      ['failed', 'Sample: check failed']
    ].forEach(function (item) {
      button(box, item[1], function () { runScenario(item[0]); });
    });
    button(actionBox(), "I'll tell you", function () { go('manual-breed', skipLead()); });
  }

  function runScenario(scenario) {
    const token = ++memory.run;
    state.hadPhoto = true;
    state.scenario = scenario;
    state.step = 'recognise';
    state.issue = '';
    memory.lead = 'Showing the sample you picked.';
    guide.play('blink');
    save();
    render();
    const finish = function () {
      if (token !== memory.run) return;
      const live = window.MeowOnboarding && typeof window.MeowOnboarding.analyseCatPhoto === 'function';
      const pending = live
        ? Promise.resolve().then(function () { return window.MeowOnboarding.analyseCatPhoto(null); }).then(function (result) {
          return { ok: true, result: result };
        }, function () { return { ok: false, reason: 'failed' }; })
        : Promise.resolve(P.mockResult(scenario));
      pending.then(function (mocked) {
        if (token !== memory.run) return;
        if (!mocked.ok) {
          state.step = 'issue';
          state.issue = mocked.reason || 'failed';
          memory.lead = '';
          guide.play('hover');
          save();
          render();
          return;
        }
        const result = mocked.result;
        if (result.cat_count > 1) {
          state.step = 'issue';
          state.issue = 'multi';
        } else if (!result.cat_count) {
          state.step = 'issue';
          state.issue = 'nocat';
        } else if (result.image_quality === 'blurry') {
          state.step = 'issue';
          state.issue = 'blur';
        } else if (result.lighting === 'dark') {
          state.step = 'issue';
          state.issue = 'dark';
        } else {
          P.applyResult(state, result);
          state.step = 'q3';
          memory.lead = result.image_quality === 'clear' && result.lighting === 'ok' ? 'Sample loaded. Change anything that does not fit.' : '';
        }
        guide.play('hover');
        save();
        render();
      });
    };
    const mocked = P.mockResult(scenario);
    const wait = mocked.ok && mocked.result.wait ? mocked.result.wait : 0;
    if (wait > 700) {
      setTimeout(function () {
        if (token !== memory.run || state.step !== 'recognise') return;
        memory.lead = 'Still showing that sample.';
        guide.play('hover');
        render();
      }, 700);
    }
    if (wait) setTimeout(finish, wait);
    else requestAnimationFrame(function () { requestAnimationFrame(finish); });
    return started;
  }

  const EYE_SRC = {
    cat01: [60, 41, 26],
    cat02: [19, 19, 24],
    cat03: [19, 19, 24],
    cat04: [19, 19, 24],
    cat05: [255, 211, 79]
  };
  const EYE_TINT = {
    Blue: [64, 122, 198],
    Green: [72, 168, 86],
    Yellow: [236, 196, 72],
    Amber: [242, 176, 52],
    Copper: [184, 96, 48]
  };

  function picked(key) {
    const value = state.appearance && state.appearance[key];
    if (!value || value === 'Not sure') return '';
    return value;
  }

  function eyeChoice() {
    return picked('eyes');
  }

  function noseChoice() {
    return picked('nose');
  }

  const MARK_PINK = [236, 154, 170];
  const NOSE_BLACK = [32, 26, 28];
  const NOSE_BROWN = [140, 82, 58];

  function sameRgb(a, b) {
    return a && b && a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] > 128 && b[3] > 128;
  }

  function tintMarks(image, assetId, eyes, ears, nose) {
    const src = EYE_SRC[assetId];
    const left = eyes === 'Two different colours' ? EYE_TINT.Blue : EYE_TINT[eyes];
    const right = eyes === 'Two different colours' ? EYE_TINT.Amber : left;
    if (!image || !image.naturalWidth) return image;
    if (!left && !ears && !nose) return image;
    const key = assetId + '|' + (eyes || '') + '|' + (ears ? ears.join(',') : '') + '|' + (nose || '');
    if (image._markKey === key && image._markCanvas) return image._markCanvas;
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const frameW = 40;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = data.data;
    const w = canvas.width;
    const h = canvas.height;
    const frames = Math.floor(w / frameW);
    function at(frame, x, y) {
      const i = (y * w + frame * frameW + x) * 4;
      return [d[i], d[i + 1], d[i + 2], d[i + 3], i];
    }
    function paint(i, rgb) {
      d[i] = rgb[0];
      d[i + 1] = rgb[1];
      d[i + 2] = rgb[2];
    }
    for (let f = 0; f < frames; f++) {
      let eyeTop = 99;
      if (src) {
        const cells = {};
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < frameW; x++) {
            const px = at(f, x, y);
            if (px[3] > 128 && px[0] === src[0] && px[1] === src[1] && px[2] === src[2]) cells[x + ',' + y] = px[4];
          }
        }
        const seen = {};
        Object.keys(cells).forEach(function (start) {
          if (seen[start]) return;
          const stack = [start];
          const group = [];
          seen[start] = true;
          while (stack.length) {
            const cur = stack.pop();
            group.push(cur);
            const parts = cur.split(',');
            const x = +parts[0];
            const y = +parts[1];
            [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (step) {
              const next = (x + step[0]) + ',' + (y + step[1]);
              if (cells[next] != null && !seen[next]) {
                seen[next] = true;
                stack.push(next);
              }
            });
          }
          const xs = group.map(function (item) { return +item.split(',')[0]; });
          const ys = group.map(function (item) { return +item.split(',')[1]; });
          const minX = Math.min.apply(null, xs);
          const maxX = Math.max.apply(null, xs);
          const minY = Math.min.apply(null, ys);
          const maxY = Math.max.apply(null, ys);
          if (group.length < 2 || group.length > 6 || maxY >= 29 || maxX - minX > 6 || maxY - minY > 3) return;
          if (minY < eyeTop) eyeTop = minY;
          if (!left) return;
          const rgb = minX < 22 ? left : right;
          group.forEach(function (item) { paint(cells[item], rgb); });
        });
      }
      if (ears) {
        for (let y = 16; y <= 22; y++) {
          const left = at(f, 18, y);
          const right = at(f, 24, y);
          const l0 = at(f, 17, y);
          const l1 = at(f, 19, y);
          const r0 = at(f, 23, y);
          if (!sameRgb(left, right)) continue;
          if (left[0] === 0 && left[1] === 0 && left[2] === 0) continue;
          function coatish(p) {
            return p[3] > 128 && !(p[0] === 0 && p[1] === 0 && p[2] === 0);
          }
          if (!coatish(l0) || !coatish(l1) || sameRgb(left, l0) || sameRgb(left, l1)) continue;
          if (!coatish(r0) || sameRgb(right, r0)) continue;
          paint(left[4], ears);
          paint(right[4], ears);
          break;
        }
      }
      if (nose && eyeTop < 90) {
        const nosePx = at(f, 22, eyeTop + 2);
        if (nosePx[3] > 128 && !(nosePx[0] === 0 && nosePx[1] === 0 && nosePx[2] === 0)) {
          const coat = at(f, 21, eyeTop + 2);
          let rgb = MARK_PINK;
          if (nose === 'Black') rgb = NOSE_BLACK;
          if (nose === 'Brown') rgb = NOSE_BROWN;
          if (nose === 'Same as the coat' && coat[3] > 128) rgb = [coat[0], coat[1], coat[2]];
          paint(nosePx[4], rgb);
        }
      }
    }
    ctx.putImageData(data, 0, 0);
    image._markKey = key;
    image._markCanvas = canvas;
    return canvas;
  }

  function sheetSrc(id, clip) {
    if (id === 'cat06') {
      const clipName = clip === 'stretch' ? 'stretch' : clip === 'blink' ? 'idle_blink' : 'idle';
      const frames = clip === 'stretch' ? 23 : 8;
      return SPRITE_ROOT + 'cat06/spritesheets/cat06_' + clipName + '_strip' + frames + '.png';
    }
    if (clip === 'stretch') {
      const file = id === 'cat01' ? 'cat_stretch_strip23.png' : id + '_stretch_strip23.png';
      return SPRITE_ROOT + 'catset_extra_assets/catset_extra_spritesheets/' + id + '_spritesheets/' + file;
    }
    const name = clip === 'blink' ? 'idle_blink' : 'idle';
    return SPRITE_ROOT + 'catset_assets/catset_spritesheets/' + id + '_spritesheets/' + id + '_' + name + '_strip8.png';
  }

  function loadSheets(id) {
    sheets.failed = false;
    return Promise.all(['idle', 'blink', 'stretch'].map(function (clip) {
      return new Promise(function (resolve) {
        const image = new Image();
        image.onload = function () { sheets[clip] = image; resolve(true); };
        image.onerror = function () { sheets.failed = true; resolve(false); };
        image.src = sheetSrc(id, clip);
      });
    }));
  }

  function startResident(id) {
    if (!id) return;
    resident.hidden = false;
    residentOn = true;
    if (residentId === id) return;
    residentId = id;
    residentMode = 'idle';
    residentFrame = 0;
    residentAcc = 0;
    residentClock = 0;
    residentBlinks = 0;
    memory.spriteNoted = false;
    loadSheets(id).then(function () {
      if (sheets.idle) sheets.idle.dataset.id = id;
      if (sheets.failed && state.step === 'q14' && !memory.spriteNoted) {
        memory.spriteNoted = true;
        render();
      }
    });
  }

  function stopResident() {
    residentOn = false;
    resident.hidden = true;
  }

  function drawResident(now) {
    requestAnimationFrame(drawResident);
    if (!residentOn) return;
    const ctx = resident.getContext('2d');
    const dt = Math.min(0.05, (now - (drawResident.last || now)) / 1000);
    drawResident.last = now;
    residentClock += dt;
    let image = residentMode === 'stretch' ? sheets.stretch : residentMode === 'blink' ? sheets.blink : sheets.idle;
    const eyes = eyeChoice();
    const ears = P.earDotColor(state.appearance && state.appearance.coat);
    const nose = noseChoice();
    if ((eyes || ears || nose) && image && residentMode !== 'stretch') {
      image = tintMarks(image, residentId, eyes, ears, nose);
    }
    const frames = residentMode === 'stretch' ? 23 : 8;
    const fps = residentMode === 'stretch' ? 12 : 8;
    if (!image || image.complete === false || !(image.naturalWidth || image.width)) return;
    residentAcc += dt;
    while (residentAcc >= 1 / fps) {
      residentAcc -= 1 / fps;
      residentFrame += 1;
      if (residentFrame >= frames) {
        residentFrame = 0;
        if (residentMode !== 'idle') residentMode = 'idle';
      }
    }
    if (residentMode === 'idle' && residentClock > 3.4) {
      residentBlinks += 1;
      residentMode = residentBlinks % 3 === 0 && sheets.stretch && !eyeChoice() && !P.earDotColor(state.appearance && state.appearance.coat) && !noseChoice() ? 'stretch' : 'blink';
      residentFrame = 0;
      residentAcc = 0;
      residentClock = 0;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 160, 160);
    ctx.drawImage(image, residentFrame * 40, 0, 40, 40, 0, 0, 160, 160);
  }

  function beginLookup() {
    state.step = 'lookup';
    state.assetId = '';
    state.parted = false;
    memory.lead = 'Matching the coat you chose to a sprite we already have.';
    stopResident();
    guide.play('hover');
    save();
    render();
    const match = P.matchAppearance(state.appearance);
    const reveal = function () {
      memory.lead = 'Using that sprite.';
      render();
      chooseAsset(match.asset.id, match.exact);
    };
    requestAnimationFrame(reveal);
  }

  function chooseAsset(id, exact) {
    state.assetId = id;
    state.assetExact = !!exact;
    state.step = 'lookup';
    memory.lead = 'Matching the coat you chose to a sprite we already have.';
    stopResident();
    save();
    render();
    loadSheets(id).then(function () {
      if (state.assetExact) {
        memory.lead = 'This is the closest sprite we have.';
        guide.play('happyHop');
        render();
        setTimeout(function () {
          if (state.assetId !== id) return;
          state.step = 'q14';
          memory.lead = '';
          save();
          render();
        }, 1100);
        return;
      }
      state.step = 'q14';
      memory.lead = "Let's check a few more details.";
      save();
      render();
    });
  }

  function paintQ14() {
    bubble.classList.add('aside');
    if (!memory.petSpot) {
      memory.petSpot = guide.anchor();
      state.parted = true;
      save();
      guide.moveTo(Math.max(130, memory.petSpot.x - 280));
    }
    placeResident(memory.petSpot);
    startResident(state.assetId);
    if (memory.lead) addText('', memory.lead);
    addText('', say('Is this [Name]?'));
    const asset = P.assetById(state.assetId);
    if (sheets.failed) addText('note', 'The sprite file did not load.');
    else if (asset) {
      const eyes = eyeChoice();
      const nose = noseChoice();
      const bits = [];
      if (eyes) bits.push('Eyes: ' + eyes + '.');
      if (nose) bits.push('Nose: ' + nose + '.');
      if (bits.length) addText('note', bits.join(' '));
    }
    const gaps = P.gapsFor(state.appearance, state.assetId).filter(function (item) { return item !== 'a confirmed coat'; });
    if (!state.assetExact && gaps.length) addText('note', 'Not on this sprite: ' + gaps.join(', ') + '.');
    const box = actionBox();
    button(box, say("Yes, that's [Name]!"), function () {
      state.status = 'complete';
      state.step = 'done';
      state.revising = false;
      memory.leaving = true;
      memory.lead = '';
      const spot = memory.petSpot || guide.anchor();
      if (window.meowDesktop && window.meowDesktop.ready) {
        memory.handoff = {
          assetId: state.assetId || 'cat02',
          name: state.name || '',
          x: spot.x,
          y: spot.y
        };
      } else if (window.meowDesktop && window.meowDesktop.depart) {
        window.meowDesktop.depart(spot);
      }
      save();
      clearContent();
      addText('', "Let's get along!");
      fitBubble();
      guide.play('happyHop');
      syncScore();
      setTimeout(function () {
        bubble.hidden = true;
        guide.play('flyAway');
        if (memory.handoff && window.meowDesktop && window.meowDesktop.ready) {
          window.meowDesktop.ready(memory.handoff);
        }
      }, 1400);
    });
    button(box, rejectLine(), function () {
      state.revising = true;
      state.parted = false;
      state.step = 'q3';
      state.editing = '';
      memory.lead = "Let's check the details again.";
      memory.petSpot = null;
      stopResident();
      guide.goHome();
      save();
      render();
    });
  }

  function rejectLine() {
    if (state.gender === 'he') return "It's not him";
    if (state.gender === 'she') return "It's not her";
    return "It's not them";
  }

  function chooseGender(value, lead) {
    state.gender = value;
    const next = state.genderNext || 'q2';
    state.genderNext = '';
    go(next, lead || '');
  }

  function paintGender() {
    if (memory.lead) addText('', memory.lead);
    addText('', say('Is [Name] a he or a she?'));
    const box = choiceBox();
    button(box, "It's a he", function () { chooseGender('he'); });
    button(box, "It's a she", function () { chooseGender('she'); });
    button(actionBox(), 'Not sure', function () { chooseGender('', skipLead()); });
  }

  function paintQ13() {
    if (memory.lead) addText('', memory.lead);
    addText('', say('Anything else I should know about [Name]?'));
    const input = document.createElement('textarea');
    input.value = state.answers.notes;
    scroller.appendChild(input);
    const box = actionBox();
    button(box, 'Continue', function () {
      state.answers.notes = input.value.trim();
      save();
      beginLookup();
    });
    button(box, 'Skip', function () {
      state.answers.notes = '';
      memory.lead = skipLead();
      save();
      beginLookup();
    });
  }

  function render() {
    if (state.status === 'complete') {
      bubble.hidden = true;
      startResident(state.assetId);
      if (!memory.leaving) guideCanvas.style.visibility = 'hidden';
      syncScore();
      return;
    }
    guideCanvas.style.visibility = 'visible';
    bubble.hidden = false;
    bubble.classList.toggle('aside', state.step === 'q14' || state.step === 'found');
    if (state.step !== 'found' && memory.presenceTimer) {
      clearInterval(memory.presenceTimer);
      memory.presenceTimer = null;
    }
    if (state.step !== 'q14' && state.step !== 'found') stopResident();
    clearContent();
    const step = state.step;
    if (step === 'resume') {
      addText('', 'Shall we carry on?');
      const box = choiceBox();
      button(box, 'Continue', function () { go(memory.resumeStep || 'q0'); });
    } else     if (step === 'q0' || step === 'q1') {
      if (memory.lead) addText('', memory.lead);
      addText('', step === 'q0' ? 'Hi there! Looking for someone?' : "What's their name?");
      const input = document.createElement('input');
      input.type = 'text';
      input.value = state.name;
      input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') submitName(input.value);
      });
      scroller.appendChild(input);
      if (memory.error) addText('error', memory.error);
      const box = choiceBox();
      button(box, 'Continue', function () { submitName(input.value); });
    } else if (step === 'gender') {
      paintGender();
    } else if (step === 'q2') {
      if (memory.lead) addText('', memory.lead);
      addText('', say('Do you have a photo of [Name]?'));
      const box = choiceBox();
      button(box, 'Choose a photo', function () { go('privacy'); });
      button(box, "I'll tell you", function () { go('manual-breed'); });
      button(box, 'Skip', function () { go('q4', skipLead()); });
    } else if (step === 'privacy') {
      addText('', 'The photo stays on this computer. You can drop it by skipping, choosing another, or telling me yourself.');
      addText('note', 'AI photo reading is off. This step does not send the photo anywhere or recognise a cat.');
      const box = choiceBox();
      button(box, 'Continue', function () {
        guide.play('headTilt');
        go('photo');
      });
      button(box, "I'll tell you", function () { go('manual-breed'); });
    } else if (step === 'photo') {
      paintSamples();
    } else if (step === 'recognise' || step === 'lookup') {
      addText('', memory.lead || 'Showing the sample you picked.');
    } else if (step === 'issue') {
      paintIssue();
    } else if (step === 'q3') {
      if (state.editing) paintEdit();
      else paintSummary();
    } else if (step.indexOf('manual-') === 0) {
      paintManual(step.slice(7));
    } else if (step === 'q4') {
      paintMulti('Anything else about how [Name] looks?', 'features', 'featureOther', 'q5');
    } else if (step === 'q5') {
      paintSingle('How does [Name] usually spend the day?', 'day', 'q6');
    } else if (step === 'q6') {
      paintSingle('How curious is [Name]?', 'curiosity', 'q7', 'I see!');
    } else if (step === 'q7') {
      paintSingle('Does [Name] like exploring?', 'exploring', 'q10');
    } else if (step === 'q8') {
      paintSingle("What's [Name] like around you?", 'around', 'q9');
    } else if (step === 'q9') {
      paintMulti('What does [Name] enjoy doing?', 'enjoys', 'enjoysOther', 'q11');
    } else if (step === 'q10') {
      paintMulti('Where does [Name] love hanging out?', 'places', 'placesOther', 'q8');
    } else if (step === 'q11') {
      paintMulti('What does [Name] love playing with?', 'toys', 'toysOther', 'q12', 'toys');
    } else if (step === 'q12') {
      paintMulti('Any favourite food?', 'foods', 'foodsOther', 'q13', 'foods');
    } else if (step === 'q13') {
      paintQ13();
    } else if (step === 'q14') {
      paintQ14();
    } else if (step === 'share') {
      paintShare();
    } else if (step === 'shared') {
      paintShared();
    } else if (step === 'found') {
      paintFound();
    } else if (step === 'away') {
      addText('', 'Yuumi knows this screen.');
      addText('', "He comes by when it's time. Right now he's with someone else.");
    }
    if (state.name && step === 'gender' && (!state.genderNext || state.genderNext === 'q2')) {
      button(actionBox(), 'Change the name', function () {
        memory.returnStep = step;
        go('q1');
      });
    }
    fitBubble();
    syncScore();
  }

  function proceedNew(name) {
    const back = memory.returnStep;
    memory.returnStep = '';
    if (name.length % 2 === 0) guide.play('happyHop');
    if (!back) state.genderNext = 'q2';
    go(back || 'gender', name + '... Got it!');
  }

  function submitName(value) {
    const name = value.trim();
    if (!name) {
      memory.error = 'I still need their name.';
      render();
      return;
    }
    state.name = name;
    memory.error = '';
    if (memory.returnStep || !window.meowDesktop || !window.meowDesktop.lookup) {
      proceedNew(name);
      return;
    }
    window.meowDesktop.lookup(name).then(function (found) {
      if (!found || found.kind === 'unknown') {
        proceedNew(name);
        return;
      }
      memory.returnStep = '';
      if (found.kind === 'unshared') {
        memory.error = 'I know that name. Only his person can share him.';
        render();
        return;
      }
      if (found.kind === 'owner') {
        go('share');
        return;
      }
      window.meowDesktop.claim(name).then(function (result) {
        if (!result || !result.ok) {
          memory.error = 'I could not bring him over.';
          render();
          return;
        }
        if (result.lease && result.lease.show) go('found', 'Yuumi... I know him.');
        else go('away');
      }).catch(function () {
        memory.error = 'I could not bring him over.';
        render();
      });
    }).catch(function () { proceedNew(name); });
  }

  function paintShare() {
    addText('', 'Yuumi already lives with you.');
    addText('', 'How often should he drop by someone else?');
    const box = choiceBox();
    [
      ['close', 'Often. Every 2 hours, 20 minutes'],
      ['sometimes', 'Sometimes. Every 8 hours, 15 minutes'],
      ['rarely', 'Rarely. Once a day, 10 minutes']
    ].forEach(function (item) {
      button(box, item[1], function () {
        window.meowDesktop.share(item[0]).then(function (result) {
          if (!result || !result.ok) {
            memory.error = 'Only his person can share him.';
            render();
            return;
          }
          go('shared');
        });
      });
    });
  }

  function paintShared() {
    addText('', 'The next person who asks for Yuumi by name can have him.');
    addText('note', 'The first time, he stays at least 10 minutes.');
  }

  function watchPresence() {
    if (!window.meowDesktop || !window.meowDesktop.beat) return;
    window.meowDesktop.beat().then(function (lease) {
      if (state.step !== 'found' || !lease || lease.show) return;
      clearInterval(memory.presenceTimer);
      memory.presenceTimer = null;
      stopResident();
      clearContent();
      addText('', "He's gone to see his person.");
      fitBubble();
    });
  }

  function paintFound() {
    bubble.classList.add('aside');
    if (!memory.petSpot) {
      memory.petSpot = guide.anchor();
      guide.moveTo(Math.max(130, memory.petSpot.x - 280));
    }
    placeResident(memory.petSpot);
    startResident('cat06');
    if (memory.lead) addText('', memory.lead);
    addText('', "He'll stay on this screen for a little while.");
    if (!memory.handed && window.meowDesktop && window.meowDesktop.ready) {
      memory.handed = true;
      const spot = memory.petSpot;
      window.meowDesktop.ready({ assetId: 'cat06', name: 'Yuumi', shared: true, x: spot.x, y: spot.y });
    }
    if (!memory.presenceTimer) {
      memory.presenceTimer = setInterval(watchPresence, 5000);
      watchPresence();
    }
  }

  window.MeowOnboarding = {
    version: '1.2',
    mode: 'simulation',
    /* Future: Supabase Edge Function analyse-cat-photo. The key stays in server secrets. */
    analyseCatPhoto: null,
    /* Future: batch daily letters from this profile. Not generated here. */
    generateDailyLetters: null,
    readProfile: function () { return read(); },
    behaviorHints: function () { return P.behaviorHints(state); }
  };

  guide = window.createGuide(guideCanvas);
  guide.setPark(parkX);
  guide.whenGone(function () { guideCanvas.style.visibility = 'hidden'; });
  const originalGoHome = function () {
    guide.moveTo(parkX(), false);
  };
  guide.goHome = originalGoHome;

  window.guideAssetsReady().then(function () {
    loadState();
    guide.start();
    if (state.status !== 'complete' && state.step === 'q0') guide.play('flyIn');
    if (state.status === 'complete') guideCanvas.style.visibility = 'hidden';
    render();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBubble);
  }).catch(function () {
    scroller.textContent = 'The guide cat did not load.';
    bubble.hidden = false;
  });

  window.addEventListener('resize', fitBubble);
  requestAnimationFrame(drawResident);
})();
