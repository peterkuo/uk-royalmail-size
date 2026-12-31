'use strict';

// Royal Mail UK inland size limits & 2026 tariffs
// Effective 7 April 2026 (Letters / Large Letters) & 5 October 2026 (Parcels / Tracked)
const TIERS = Object.freeze([
  {
    id: 'letter',
    name: 'Letter',
    maxL: 24.0,
    maxW: 16.5,
    maxD: 0.5,
    maxG: 100,
    slotLabel: '5 mm slot',
    limitsText: 'Max 24.0 × 16.5 × 0.5 cm · up to 100 g'
  },
  {
    id: 'large',
    name: 'Large Letter',
    maxL: 35.3,
    maxW: 25.0,
    maxD: 2.5,
    maxG: 750,
    maxGTrackedOnline: 1000,
    slotLabel: '25 mm slot',
    limitsText: 'Max 35.3 × 25.0 × 2.5 cm · up to 750 g (1 kg Online Tracked)'
  },
  {
    id: 'small',
    name: 'Small Parcel',
    maxL: 45.0,
    maxW: 35.0,
    maxD: 16.0,
    maxG: 2000,
    slotLabel: 'Small box',
    limitsText: 'Max 45.0 × 35.0 × 16.0 cm · up to 2 kg'
  },
  {
    id: 'medium',
    name: 'Medium Parcel',
    maxL: 61.0,
    maxW: 46.0,
    maxD: 46.0,
    maxG: 20000,
    slotLabel: 'Medium box',
    limitsText: 'Max 61.0 × 46.0 × 46.0 cm · up to 20 kg'
  }
]);

const PRESETS = Object.freeze({
  letter: { l: 21.0, w: 15.0, d: 0.4, g: 45, label: 'Card (5 mm)' },
  large: { l: 32.0, w: 23.0, d: 1.2, g: 180, label: 'A4 Letter' },
  small: { l: 28.0, w: 21.0, d: 8.0, g: 650, label: 'Small Box' },
  medium: { l: 50.0, w: 38.0, d: 25.0, g: 3200, label: 'Large Box' }
});

function formatPrice(pence) {
  if (pence < 100) return `£0.${String(pence).padStart(2, '0')} (${pence}p)`;
  return `£${(pence / 100).toFixed(2)}`;
}

function formatCm(val) {
  return Number.isInteger(val) ? `${val}.0` : String(Math.round(val * 10) / 10);
}

function formatWeight(g) {
  if (g >= 1000) {
    const kg = (g / 1000).toFixed(g % 1000 === 0 ? 0 : 2).replace(/\.?0+$/, '');
    return `${g.toLocaleString('en-GB')} g (${kg} kg)`;
  }
  return `${Math.round(g).toLocaleString('en-GB')} g`;
}

function ratesFor(tierId, g, channel) {
  const isOnline = channel === 'online';
  if (tierId === 'letter') {
    return {
      rates: [
        { service: '2nd Class', note: '2–3 working days aim · up to 100 g', pence: 91 },
        { service: '1st Class', note: 'Next working day aim · up to 100 g', pence: 180 }
      ],
      tip: ''
    };
  }

  if (tierId === 'large') {
    if (g > 750) {
      return {
        rates: [
          { service: 'Tracked 48 (Online)', note: '2–3 working days · tracked up to 1 kg', pence: 290 },
          { service: 'Tracked 24 (Online)', note: 'Next working day · tracked up to 1 kg', pence: 390 }
        ],
        tip: 'Standard 1st & 2nd Class Large Letters cap at 750 g. Between 751 g and 1,000 g, only Online Tracked accepts Large Letter format (otherwise use Small Parcel).'
      };
    }
    let second = 155;
    let first = 330;
    let band = 'up to 100 g';
    if (g > 500) {
      second = 270;
      first = 360;
      band = '501–750 g';
    } else if (g > 250) {
      second = 240;
      first = 360;
      band = '251–500 g';
    } else if (g > 100) {
      second = 190;
      first = 360;
      band = '101–250 g';
    }
    const rates = [
      { service: '2nd Class', note: `2–3 working days · ${band}`, pence: second },
      { service: '1st Class', note: `Next working day aim · ${band}`, pence: first }
    ];
    let tip = '';
    if (isOnline) {
      rates.push(
        { service: 'Tracked 48 (Online)', note: '2–3 working days · tracked up to 1 kg', pence: 290 },
        { service: 'Tracked 24 (Online)', note: 'Next working day · tracked up to 1 kg', pence: 390 }
      );
      rates.sort((a, b) => a.pence - b.pence);
    } else if (g > 500) {
      tip = 'Tip: Online Tracked 48 costs £2.90 (only 20p more than 2nd Class) and includes tracking.';
    }
    return { rates, tip };
  }

  if (tierId === 'small') {
    const rates = isOnline
      ? [
          { service: 'Tracked 48 (Online)', note: '2–3 working days · tracked up to 2 kg', pence: 375 },
          { service: '2nd Class (Online)', note: '2–3 working days · up to 2 kg', pence: 440 },
          { service: 'Tracked 24 (Online)', note: 'Next working day · tracked up to 2 kg', pence: 480 },
          { service: '1st Class (Online)', note: 'Next working day aim · up to 2 kg', pence: 570 }
        ]
      : [
          { service: '2nd Class', note: '2–3 working days · up to 2 kg', pence: 460 },
          { service: 'Tracked 48 (Post Office)', note: '2–3 working days · counter rate', pence: 470 },
          { service: '1st Class', note: 'Next working day aim · up to 2 kg', pence: 590 },
          { service: 'Tracked 24 (Post Office)', note: 'Next working day · counter rate', pence: 605 }
        ];
    const tip = isOnline
      ? ''
      : 'Tip: Buying online (Click & Drop) drops Small Parcel Tracked 48 to £3.75 (saves 85p vs 2nd Class counter).';
    return { rates, tip };
  }

  if (tierId === 'medium') {
    const band = g <= 2000 ? '2kg' : g <= 10000 ? '10kg' : '20kg';
    const bandText = band === '2kg' ? 'up to 2 kg' : band === '10kg' ? '2–10 kg' : '10–20 kg';
    const table = {
      '2kg': { c2: 750, c1: 870, o2: 700, o1: 820, t48: 570, t24: 675 },
      '10kg': { c2: 950, c1: 1090, o2: 900, o1: 1040, t48: 755, t24: 880 },
      '20kg': { c2: 1420, c1: 1690, o2: 1370, o1: 1640, t48: 1225, t24: 1430 }
    }[band];

    const rates = isOnline
      ? [
          { service: 'Tracked 48 (Online)', note: `2–3 working days · ${bandText}`, pence: table.t48 },
          { service: 'Tracked 24 (Online)', note: `Next working day · ${bandText}`, pence: table.t24 },
          { service: '2nd Class (Online)', note: `2–3 working days · ${bandText}`, pence: table.o2 },
          { service: '1st Class (Online)', note: `Next working day aim · ${bandText}`, pence: table.o1 }
        ]
      : [
          { service: '2nd Class', note: `2–3 working days · ${bandText}`, pence: table.c2 },
          { service: '1st Class', note: `Next working day aim · ${bandText}`, pence: table.c1 }
        ];
    const tip = isOnline
      ? ''
      : `Tip: Online rates start from ${formatPrice(table.t48)} (Tracked 48) or ${formatPrice(table.o2)} (2nd Class) for ${bandText}.`;
    return { rates, tip };
  }

  return {
    rates: [],
    tip: 'Exceeds Royal Mail UK standard Medium Parcel limits (61 × 46 × 46 cm / 20 kg). Consider Parcelforce Worldwide or a multi-parcel split.'
  };
}

function explainMissedTier(prevTier, dims, g) {
  const [l, w, d] = dims;
  const reasons = [];
  if (l > prevTier.maxL) reasons.push(`length ${formatCm(l)} cm > ${formatCm(prevTier.maxL)} cm`);
  if (w > prevTier.maxW) reasons.push(`width ${formatCm(w)} cm > ${formatCm(prevTier.maxW)} cm`);
  if (d > prevTier.maxD) reasons.push(`thickness ${formatCm(d)} cm > ${formatCm(prevTier.maxD)} cm (${prevTier.slotLabel})`);
  if (g > prevTier.maxG) reasons.push(`weight ${formatWeight(g)} > ${formatWeight(prevTier.maxG)}`);
  return reasons.join('; ');
}

function evaluateRoyalMail(rawL, rawW, rawD, rawG, channel = 'counter') {
  const lNum = Number(rawL);
  const wNum = Number(rawW);
  const dNum = Number(rawD);
  const gNum = Number(rawG);

  const valid = Number.isFinite(lNum) && Number.isFinite(wNum) && Number.isFinite(dNum) && Number.isFinite(gNum) &&
    lNum > 0 && wNum > 0 && dNum > 0 && gNum > 0;

  if (!valid) {
    return { valid: false, dims: [0, 0, 0], g: 0, tier: null, rates: [], tip: '', bottleneck: '' };
  }

  const dims = [lNum, wNum, dNum].sort((a, b) => b - a);
  const [l, w, d] = dims;
  const g = gNum;
  const isOnline = channel === 'online';

  let matched = null;
  let matchedIndex = -1;

  for (let i = 0; i < TIERS.length; i++) {
    const t = TIERS[i];
    const fitsDims = l <= t.maxL && w <= t.maxW && d <= t.maxD;
    const maxWeight = (t.id === 'large' && isOnline) ? t.maxGTrackedOnline : t.maxG;
    if (fitsDims && g <= maxWeight) {
      matched = t;
      matchedIndex = i;
      break;
    }
  }

  if (!matched) {
    const last = TIERS[TIERS.length - 1];
    const reason = explainMissedTier(last, dims, g);
    const { rates, tip } = ratesFor('over', g, channel);
    return {
      valid: true,
      dims,
      g,
      tier: {
        id: 'over',
        name: 'Over Medium Parcel',
        maxL: last.maxL,
        maxW: last.maxW,
        maxD: last.maxD,
        maxG: last.maxG,
        limitsText: 'Exceeds 61.0 × 46.0 × 46.0 cm or 20 kg'
      },
      rates,
      tip,
      bottleneck: `Exceeds Medium Parcel: ${reason}.`,
      statusKind: 'over'
    };
  }

  const { rates, tip } = ratesFor(matched.id, g, channel);
  let bottleneck = `Fits cleanly inside ${matched.name} (${matched.slotLabel}).`;
  let statusKind = 'ok';

  if (matchedIndex > 0) {
    const prev = TIERS[matchedIndex - 1];
    const missReason = explainMissedTier(prev, dims, g);
    bottleneck = `Missed ${prev.name}: ${missReason}.`;
    statusKind = 'bump';
  }

  // Helpful nudge if Large Letter fits dimensions up to 1kg while user is in counter mode
  let finalTip = tip;
  if (matched.id === 'small' && !isOnline && l <= 35.3 && w <= 25.0 && d <= 2.5 && g > 750 && g <= 1000) {
    finalTip = 'Tip: Switch to Online — Tracked 48 accepts Large Letters up to 1 kg for £2.90 (saves £1.70).';
  }

  return {
    valid: true,
    dims,
    g,
    tier: matched,
    rates,
    tip: finalTip,
    bottleneck,
    statusKind
  };
}

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const stateKey = 'uk-royalmail-size.state.v1';
  const dialog = document.querySelector('dialog');
  const toast = el('toast');
  const toastText = el('toastText');
  const toastUndo = el('toastUndo');

  const dimL = el('dimL');
  const dimW = el('dimW');
  const dimD = el('dimD');
  const weightG = el('weightG');
  const weightKg = el('weightKg');
  const chCounter = el('chCounter');
  const chOnline = el('chOnline');
  const resetBtn = el('reset');
  const shareBtn = el('share');
  const presetBtns = [...document.querySelectorAll('.preset-btn')];

  const tierIcon = el('tierIcon');
  const tierName = el('tierName');
  const tierLimits = el('tierLimits');
  const slotChecks = el('slotChecks');
  const bottleneckEl = el('bottleneck');
  const channelLabel = el('channelLabel');
  const ratesList = el('ratesList');
  const rateTip = el('rateTip');

  let channel = 'counter';
  let lastSnapshot = null;
  let toastTimer = 0;
  let activeEvaluation = null;

  function showToast(message, durationMs = 1800, undoSnap = null) {
    if (!toast || !toastText) return;
    clearTimeout(toastTimer);
    toastText.textContent = String(message ?? '');
    if (toastUndo) {
      if (undoSnap) {
        lastSnapshot = undoSnap;
        toastUndo.hidden = false;
      } else {
        lastSnapshot = null;
        toastUndo.hidden = true;
      }
    }
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (toastUndo) toastUndo.hidden = true;
      lastSnapshot = null;
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, durationMs);
  }

  window.addEventListener('error', () => {
    showToast('Unexpected error occurred. Try reloading.', 3200);
  });
  window.addEventListener('unhandledrejection', () => {
    showToast('Unexpected error occurred. Try reloading.', 3200);
  });

  if (typeof RELEASE === 'string') {
    el('version').textContent = RELEASE;
  }

  function translateShell() {
    const code = detectLanguage(navigator.languages, navigator.language);
    const t = messages[code] || messages.en;
    document.documentElement.lang = code;
    document.documentElement.dir = 'ltr';
    el('help').setAttribute('aria-label', t.help);
    el('close').setAttribute('aria-label', t.close);
    for (const node of document.querySelectorAll('[data-text]')) {
      if (t[node.dataset.text]) node.textContent = t[node.dataset.text];
    }
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'uk-royalmail-size', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
  }

  function currentInputs() {
    return {
      l: dimL.value.trim(),
      w: dimW.value.trim(),
      d: dimD.value.trim(),
      g: weightG.value.trim(),
      channel
    };
  }

  function saveState() {
    const payload = { schemaVersion: 1, ...currentInputs() };
    try {
      localStorage.setItem(stateKey, JSON.stringify(payload));
    } catch {}
  }

  function loadInitialState() {
    // 1. Check URL hash params first (#l=28&w=21&d=8&g=650&ch=online)
    const rawHash = location.hash.startsWith('#') ? location.hash.slice(1) : '';
    if (rawHash) {
      const hp = new URLSearchParams(rawHash);
      const l = hp.get('l'), w = hp.get('w'), d = hp.get('d'), g = hp.get('g'), ch = hp.get('ch');
      const nums = [l, w, d, g].map(Number);
      if (nums.every(n => Number.isFinite(n) && n > 0 && n <= 100000)) {
        dimL.value = String(l);
        dimW.value = String(w);
        dimD.value = String(d);
        weightG.value = String(g);
        if (ch === 'online' || ch === 'counter') channel = ch;
        return;
      }
    }

    // 2. Check saved browser storage state
    try {
      const raw = localStorage.getItem(stateKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.schemaVersion === 1) {
          if (typeof parsed.l === 'string') dimL.value = parsed.l;
          if (typeof parsed.w === 'string') dimW.value = parsed.w;
          if (typeof parsed.d === 'string') dimD.value = parsed.d;
          if (typeof parsed.g === 'string') weightG.value = parsed.g;
          if (parsed.channel === 'online' || parsed.channel === 'counter') channel = parsed.channel;
          return;
        }
      }
    } catch {}

    // 3. Sensible first-visit preset (A4 Large Letter) so screen is immediately informative
    const def = PRESETS.large;
    dimL.value = String(def.l);
    dimW.value = String(def.w);
    dimD.value = String(def.d);
    weightG.value = String(def.g);
  }

  function updatePresetHighlight() {
    const l = Number(dimL.value), w = Number(dimW.value), d = Number(dimD.value), g = Number(weightG.value);
    for (const btn of presetBtns) {
      const p = PRESETS[btn.dataset.preset];
      const match = p && l === p.l && w === p.w && d === p.d && g === p.g;
      btn.setAttribute('aria-pressed', match ? 'true' : 'false');
    }
  }

  function renderTierIcon(tierId) {
    if (tierId === 'letter' || tierId === 'large') {
      const thick = tierId === 'letter' ? 4 : 8;
      tierIcon.innerHTML =
        `<rect x="3" y="4" width="30" height="20" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"></rect>` +
        `<path d="M4 6l14 9L32 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>` +
        `<line x1="11" y1="${24 + thick * 0.25}" x2="25" y2="${24 + thick * 0.25}" stroke="currentColor" stroke-width="${thick === 4 ? 1.5 : 2.5}" stroke-linecap="round"></line>`;
    } else if (tierId === 'small' || tierId === 'medium') {
      tierIcon.innerHTML =
        `<path d="M6 10l12-6 12 6v10l-12 6-12-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"></path>` +
        `<path d="M6 10l12 6 12-6M18 16v10" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"></path>`;
    } else {
      tierIcon.innerHTML =
        `<circle cx="18" cy="14" r="10" fill="none" stroke="currentColor" stroke-width="2"></circle>` +
        `<line x1="18" y1="9" x2="18" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round"></line>` +
        `<circle cx="18" cy="18.5" r="1.2" fill="currentColor"></circle>`;
    }
  }

  function renderChecks(res) {
    slotChecks.replaceChildren();
    if (!res.valid || !res.tier) return;
    const t = res.tier;
    const maxWeight = (t.id === 'large' && channel === 'online') ? t.maxGTrackedOnline : t.maxG;
    const items = [
      { label: 'Length', val: res.dims[0], max: t.maxL, unit: 'cm', fmt: formatCm },
      { label: 'Width', val: res.dims[1], max: t.maxW, unit: 'cm', fmt: formatCm },
      { label: 'Thick', val: res.dims[2], max: t.maxD, unit: 'cm', fmt: formatCm },
      { label: 'Weight', val: res.g, max: maxWeight, unit: 'g', fmt: v => Math.round(v).toLocaleString('en-GB') }
    ];

    for (const item of items) {
      const fail = item.val > item.max;
      const pct = Math.min(100, Math.round((item.val / item.max) * 100));
      const chip = document.createElement('div');
      chip.className = 'check-chip' + (fail ? ' is-fail' : '');

      const lbl = document.createElement('span');
      lbl.className = 'check-label';
      const titleSpan = document.createElement('span');
      titleSpan.textContent = item.label;
      const maxSpan = document.createElement('span');
      maxSpan.textContent = `/ ${item.fmt(item.max)}${item.unit === 'g' ? 'g' : ''}`;
      lbl.append(titleSpan, maxSpan);

      const val = document.createElement('span');
      val.className = 'check-val';
      val.textContent = `${item.fmt(item.val)} ${item.unit}`;

      const bar = document.createElement('div');
      bar.className = 'check-bar';
      const fill = document.createElement('div');
      fill.className = 'check-fill';
      fill.style.width = `${pct}%`;
      bar.append(fill);

      chip.append(lbl, val, bar);
      slotChecks.append(chip);
    }
  }

  function render() {
    chCounter.setAttribute('aria-pressed', channel === 'counter' ? 'true' : 'false');
    chOnline.setAttribute('aria-pressed', channel === 'online' ? 'true' : 'false');
    channelLabel.textContent = channel === 'online' ? 'Online (Click & Drop)' : 'Post Office / Stamps';

    const gRaw = Number(weightG.value);
    if (Number.isFinite(gRaw) && gRaw >= 1000) {
      weightKg.textContent = `(${(gRaw / 1000).toFixed(2).replace(/\.?0+$/, '')} kg)`;
    } else {
      weightKg.textContent = '';
    }

    const anyFilled = Boolean(dimL.value.trim() || dimW.value.trim() || dimD.value.trim() || weightG.value.trim());
    resetBtn.disabled = !anyFilled;

    updatePresetHighlight();

    const res = evaluateRoyalMail(dimL.value, dimW.value, dimD.value, weightG.value, channel);
    activeEvaluation = res;

    if (!res.valid) {
      renderTierIcon('letter');
      tierName.textContent = 'Enter size & weight';
      tierName.classList.remove('is-over');
      tierLimits.textContent = 'Enter all 3 sides (cm) and weight (g), or pick a preset.';
      slotChecks.replaceChildren();
      bottleneckEl.textContent = 'Waiting for dimensions and weight.';
      bottleneckEl.className = 'bottleneck';
      ratesList.replaceChildren();
      rateTip.hidden = true;
      shareBtn.disabled = true;
      saveState();
      return;
    }

    shareBtn.disabled = false;
    renderTierIcon(res.tier.id);
    tierName.textContent = res.tier.name;
    tierName.classList.toggle('is-over', res.tier.id === 'over');
    tierLimits.textContent = res.tier.limitsText;

    renderChecks(res);

    bottleneckEl.textContent = res.bottleneck;
    bottleneckEl.className = 'bottleneck' +
      (res.statusKind === 'bump' ? ' is-bump' : res.statusKind === 'over' ? ' is-over' : '');

    ratesList.replaceChildren();
    if (res.rates.length) {
      const minPence = Math.min(...res.rates.map(r => r.pence));
      for (const r of res.rates) {
        const li = document.createElement('li');
        li.className = 'rate-row' + (r.pence === minPence ? ' is-cheapest' : '');

        const left = document.createElement('div');
        left.className = 'rate-service';
        const name = document.createElement('span');
        name.className = 'rate-name';
        name.textContent = r.service;
        const note = document.createElement('span');
        note.className = 'rate-note';
        note.textContent = r.note;
        left.append(name, note);

        const price = document.createElement('span');
        price.className = 'rate-price';
        price.textContent = formatPrice(r.pence);

        li.append(left, price);
        ratesList.append(li);
      }
    } else {
      const li = document.createElement('li');
      li.className = 'rate-row';
      const left = document.createElement('div');
      left.className = 'rate-service';
      const name = document.createElement('span');
      name.className = 'rate-name';
      name.textContent = 'No standard Royal Mail rate';
      const note = document.createElement('span');
      note.className = 'rate-note';
      note.textContent = 'Check Parcelforce Worldwide or split into smaller boxes.';
      left.append(name, note);
      li.append(left);
      ratesList.append(li);
    }

    if (res.tip) {
      rateTip.textContent = res.tip;
      rateTip.hidden = false;
    } else {
      rateTip.textContent = '';
      rateTip.hidden = true;
    }

    saveState();
  }

  for (const input of [dimL, dimW, dimD, weightG]) {
    input.addEventListener('input', render);
  }

  for (const btn of presetBtns) {
    btn.addEventListener('click', () => {
      const p = PRESETS[btn.dataset.preset];
      if (!p) return;
      dimL.value = String(p.l);
      dimW.value = String(p.w);
      dimD.value = String(p.d);
      weightG.value = String(p.g);
      render();
    });
  }

  chCounter.addEventListener('click', () => {
    channel = 'counter';
    render();
  });

  chOnline.addEventListener('click', () => {
    channel = 'online';
    render();
  });

  resetBtn.addEventListener('click', () => {
    const snap = currentInputs();
    if (!snap.l && !snap.w && !snap.d && !snap.g) return;
    dimL.value = '';
    dimW.value = '';
    dimD.value = '';
    weightG.value = '';
    render();
    showToast('Cleared inputs', 4000, snap);
  });

  if (toastUndo) {
    toastUndo.addEventListener('click', () => {
      if (!lastSnapshot) return;
      dimL.value = lastSnapshot.l;
      dimW.value = lastSnapshot.w;
      dimD.value = lastSnapshot.d;
      weightG.value = lastSnapshot.g;
      channel = lastSnapshot.channel;
      clearTimeout(toastTimer);
      toast.classList.remove('show');
      toastUndo.hidden = true;
      lastSnapshot = null;
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
      render();
    });
  }

  shareBtn.addEventListener('click', async () => {
    if (!activeEvaluation || !activeEvaluation.valid) return;
    const [l, w, d] = activeEvaluation.dims;
    const cheapest = activeEvaluation.rates[0];
    const rateSummary = cheapest
      ? `${cheapest.service} ${formatPrice(cheapest.pence)}`
      : 'Over Medium Parcel limits';
    const chanText = channel === 'online' ? 'Online' : 'Post Office';
    const params = new URLSearchParams({
      l: String(l),
      w: String(w),
      d: String(d),
      g: String(activeEvaluation.g),
      ch: channel
    });
    const shareUrl = location.protocol === 'file:'
      ? 'https://peterkuo.github.io/uk-royalmail-size/#' + params.toString()
      : location.origin + location.pathname + '#' + params.toString();

    const summary = `Royal Mail UK (${chanText}): ${formatCm(l)} × ${formatCm(w)} × ${formatCm(d)} cm, ${formatWeight(activeEvaluation.g)} → ${activeEvaluation.tier.name} (${rateSummary})\n${shareUrl}`;

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Royal Mail Size & Rate Finder (UK)',
          text: summary
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast('Copied size & rate summary');
        return;
      } catch {}
    }

    showToast('Unable to copy automatically — select text to copy');
  });

  el('help').addEventListener('click', () => dialog.showModal());

  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (event.key === '?' && !dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  });

  window.canApplyAppUpdate = () => {
    const snap = currentInputs();
    const def = PRESETS.large;
    const isDefault = Number(snap.l) === def.l && Number(snap.w) === def.w &&
      Number(snap.d) === def.d && Number(snap.g) === def.g;
    const isEmpty = !snap.l && !snap.w && !snap.d && !snap.g;
    return isDefault || isEmpty;
  };

  translateShell();
  loadInitialState();
  render();
}

if (typeof module !== 'undefined') {
  module.exports = { evaluateRoyalMail, formatPrice, TIERS, PRESETS };
}

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
