import './styles.css';
import { RiveScreenController } from './riveController';
import {
  SCREEN1_COPY,
  SCREEN2_BADGES,
  SCREEN2_IDLE_TEXT,
  SCREEN3_IDLE_TEXT,
  SCREEN3_STEPS,
  SCREEN4_COPY,
  SCREEN5_QUIZ,
  SCREEN5_VICTORY_BANNER,
  SCREENS,
  type ScreenId,
} from './screens';

interface AppState {
  currentScreen: ScreenId;
  // Screen 1
  s1IsIPv6: boolean;
  // Screen 2
  s2AddrType: 0 | 1 | 2 | 3;
  // Screen 3
  s3Step: 0 | 1 | 2 | 3 | 4;
  // Screen 4
  s4IsMulticast: boolean;
  // Screen 5
  s5Progress: 0 | 1 | 2 | 3;
  s5Errors: number;
  s5WrongIndices: Set<number>;
  s5Feedback: { kind: 'correct' | 'wrong'; text: string } | null;
  s5VictoryLaunched: boolean;
}

const state: AppState = {
  currentScreen: 1,
  s1IsIPv6: false,
  s2AddrType: 0,
  s3Step: 0,
  s4IsMulticast: false,
  s5Progress: 0,
  s5Errors: 0,
  s5WrongIndices: new Set<number>(),
  s5Feedback: null,
  s5VictoryLaunched: false,
};

const riveController = new RiveScreenController();
let victoryTimer: number | null = null;

function clearVictoryTimer(): void {
  if (victoryTimer !== null) {
    window.clearTimeout(victoryTimer);
    victoryTimer = null;
  }
}

function resetAllScreenState(): void {
  clearVictoryTimer();
  state.s1IsIPv6 = false;
  state.s2AddrType = 0;
  state.s3Step = 0;
  state.s4IsMulticast = false;
  state.s5Progress = 0;
  state.s5Errors = 0;
  state.s5WrongIndices.clear();
  state.s5Feedback = null;
  state.s5VictoryLaunched = false;
}

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) {
  throw new Error('Missing #app root element');
}

// Persistent shell with a single canvas reused across all 5 artboards
root.innerHTML = `
  <header class="topbar">
    <div class="brand">
      <span class="brand-badge">IPv6</span>
      <h1 class="brand-title">PixelForge — Mission IPv6</h1>
    </div>
    <nav class="stepper" id="stepper" aria-label="Navigation des écrans"></nav>
    <div class="nav-arrows">
      <button type="button" class="btn btn-nav" id="btn-prev">← Précédent</button>
      <button type="button" class="btn btn-nav btn-primary" id="btn-next">Suivant →</button>
    </div>
  </header>

  <main class="workspace">
    <section class="canvas-card" aria-label="Scène interactive Rive">
      <div class="canvas-stage" id="canvas-stage">
        <canvas id="rive-canvas"></canvas>
        <div class="canvas-status" id="canvas-status">Chargement de la scène…</div>
      </div>
      <div class="canvas-footer">
        <span id="footer-artboard">Artboard : <code>Screen1_NAT</code></span>
        <span>State Machine : <code>SM_Main</code></span>
      </div>
    </section>

    <aside class="panel" id="side-panel"></aside>
  </main>
`;

const stepperEl = document.querySelector<HTMLElement>('#stepper')!;
const btnPrev = document.querySelector<HTMLButtonElement>('#btn-prev')!;
const btnNext = document.querySelector<HTMLButtonElement>('#btn-next')!;
const riveCanvasEl = document.querySelector<HTMLCanvasElement>('#rive-canvas')!;
const statusEl = document.querySelector<HTMLDivElement>('#canvas-status')!;
const footerArtboardEl = document.querySelector<HTMLSpanElement>('#footer-artboard')!;
const sidePanelEl = document.querySelector<HTMLElement>('#side-panel')!;

function mountScreen(id: ScreenId): void {
  // Forget previous screen answers/history on every navigation
  resetAllScreenState();
  state.currentScreen = id;

  const def = SCREENS.find((s) => s.id === id)!;
  footerArtboardEl.innerHTML = `Artboard : <code>${def.artboard}</code>`;

  riveController.showArtboard(riveCanvasEl, def.artboard, {
    onReady: () => {
      statusEl.className = 'canvas-status is-hidden';
    },
    onError: (msg) => {
      statusEl.textContent = msg;
      statusEl.className = 'canvas-status is-error';
    },
  });

  renderStepper();
  renderPanel();
}

function renderStepper(): void {
  stepperEl.innerHTML = '';
  for (const s of SCREENS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isActive = s.id === state.currentScreen;
    btn.className = `step-pill${isActive ? ' is-active' : ''}`;
    btn.setAttribute('aria-current', isActive ? 'step' : 'false');
    btn.innerHTML = `<span class="step-num">${s.id}</span><span>${s.shortLabel}</span>`;
    btn.addEventListener('click', () => {
      if (s.id !== state.currentScreen) {
        mountScreen(s.id);
      }
    });
    stepperEl.appendChild(btn);
  }

  btnPrev.disabled = state.currentScreen === 1;
  btnNext.disabled = state.currentScreen === 5;
}

function renderPanel(): void {
  const def = SCREENS.find((s) => s.id === state.currentScreen)!;
  sidePanelEl.innerHTML = '';

  switch (state.currentScreen) {
    case 1:
      renderScreen1(def.title);
      break;
    case 2:
      renderScreen2(def.title);
      break;
    case 3:
      renderScreen3(def.title);
      break;
    case 4:
      renderScreen4(def.title);
      break;
    case 5:
      renderScreen5(def.title);
      break;
  }
}

function renderScreen1(title: string): void {
  const controlsCard = document.createElement('section');
  controlsCard.className = 'card';
  controlsCard.innerHTML = `
    <span class="section-tag">Écran 1 / 5 — Contrôles</span>
    <h2 class="screen-heading">${title}</h2>
    <div class="control-stack">
      <div class="toggle-group" role="group" aria-label="Sélection du protocole">
        <button type="button" class="toggle-btn ${!state.s1IsIPv6 ? 'is-active-red' : ''}" id="s1-ipv4">
          ${SCREEN1_COPY.ipv4Label}
        </button>
        <button type="button" class="toggle-btn ${state.s1IsIPv6 ? 'is-active-green' : ''}" id="s1-ipv6">
          ${SCREEN1_COPY.ipv6Label}
        </button>
      </div>
      <button type="button" class="btn ${state.s1IsIPv6 ? 'btn-success' : 'btn-danger'}" id="s1-send">
        ${SCREEN1_COPY.actionLabel}
      </button>
    </div>
  `;

  const explanationCard = document.createElement('section');
  explanationCard.className = `card explanation-card ${state.s1IsIPv6 ? 'tone-green' : 'tone-red'}`;
  explanationCard.innerHTML = `
    <span class="section-tag">${state.s1IsIPv6 ? 'IPv6 actif — Bout en bout' : 'IPv4 actif — NAT Strict'}</span>
    <p class="explanation-text">${state.s1IsIPv6 ? SCREEN1_COPY.ipv6Text : SCREEN1_COPY.ipv4Text}</p>
  `;

  sidePanelEl.append(controlsCard, explanationCard);

  controlsCard.querySelector('#s1-ipv4')!.addEventListener('click', () => {
    state.s1IsIPv6 = false;
    riveController.setBoolean('isIPv6', false);
    renderPanel();
  });

  controlsCard.querySelector('#s1-ipv6')!.addEventListener('click', () => {
    state.s1IsIPv6 = true;
    riveController.setBoolean('isIPv6', true);
    renderPanel();
  });

  controlsCard.querySelector('#s1-send')!.addEventListener('click', () => {
    riveController.fireTrigger('sendPacket');
  });
}

function renderScreen2(title: string): void {
  const activeBadge = SCREEN2_BADGES.find((b) => b.value === state.s2AddrType);
  const toneClass = activeBadge
    ? activeBadge.accent === 'cyan'
      ? 'tone-cyan'
      : activeBadge.accent === 'purple'
        ? 'tone-purple'
        : 'tone-green'
    : '';

  const controlsCard = document.createElement('section');
  controlsCard.className = 'card';
  controlsCard.innerHTML = `
    <span class="section-tag">Écran 2 / 5 — Portée des adresses</span>
    <h2 class="screen-heading">${title}</h2>
    <div class="control-stack" id="s2-badges"></div>
    <button type="button" class="btn btn-ghost" id="s2-reset" ${state.s2AddrType === 0 ? 'disabled' : ''}>
      Réinitialiser
    </button>
  `;

  const badgesContainer = controlsCard.querySelector('#s2-badges')!;
  for (const badge of SCREEN2_BADGES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn choice-btn accent-${badge.accent}${state.s2AddrType === badge.value ? ' is-active' : ''}`;
    btn.textContent = badge.label;
    btn.addEventListener('click', () => {
      state.s2AddrType = badge.value;
      riveController.setNumber('addrType', badge.value);
      renderPanel();
    });
    badgesContainer.appendChild(btn);
  }

  controlsCard.querySelector('#s2-reset')!.addEventListener('click', () => {
    state.s2AddrType = 0;
    riveController.setNumber('addrType', 0);
    renderPanel();
  });

  const explanationCard = document.createElement('section');
  explanationCard.className = `card explanation-card ${toneClass}`;
  explanationCard.innerHTML = `
    <span class="section-tag">${activeBadge ? activeBadge.label : 'En attente de sélection'}</span>
    <p class="explanation-text">${activeBadge ? activeBadge.text : SCREEN2_IDLE_TEXT}</p>
  `;

  sidePanelEl.append(controlsCard, explanationCard);
}

function renderScreen3(title: string): void {
  const activeStep = SCREEN3_STEPS.find((st) => st.value === state.s3Step);
  const toneClass = activeStep
    ? activeStep.accent === 'cyan'
      ? 'tone-cyan'
      : activeStep.accent === 'purple'
        ? 'tone-purple'
        : activeStep.accent === 'emerald'
          ? 'tone-green'
          : 'tone-amber'
    : '';

  const controlsCard = document.createElement('section');
  controlsCard.className = 'card';
  controlsCard.innerHTML = `
    <span class="section-tag">Écran 3 / 5 — Séquence SLAAC</span>
    <h2 class="screen-heading">${title}</h2>
    <div class="control-stack" id="s3-steps"></div>
    <button type="button" class="btn btn-ghost" id="s3-reset" ${state.s3Step === 0 ? 'disabled' : ''}>
      Réinitialiser
    </button>
  `;

  const stepsContainer = controlsCard.querySelector('#s3-steps')!;
  for (const stepDef of SCREEN3_STEPS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn choice-btn accent-${stepDef.accent}${state.s3Step === stepDef.value ? ' is-active' : ''}`;
    btn.textContent = stepDef.label;
    btn.addEventListener('click', () => {
      state.s3Step = stepDef.value;
      riveController.setNumber('step', stepDef.value);
      renderPanel();
    });
    stepsContainer.appendChild(btn);
  }

  controlsCard.querySelector('#s3-reset')!.addEventListener('click', () => {
    state.s3Step = 0;
    riveController.setNumber('step', 0);
    renderPanel();
  });

  const explanationCard = document.createElement('section');
  explanationCard.className = `card explanation-card ${toneClass}`;
  explanationCard.innerHTML = `
    <span class="section-tag">${activeStep ? activeStep.label : 'Étape 0 — PC-J2 hors ligne'}</span>
    <p class="explanation-text">${activeStep ? activeStep.text : SCREEN3_IDLE_TEXT}</p>
  `;

  sidePanelEl.append(controlsCard, explanationCard);
}

function renderScreen4(title: string): void {
  const controlsCard = document.createElement('section');
  controlsCard.className = 'card';
  controlsCard.innerHTML = `
    <span class="section-tag">Écran 4 / 5 — Diffusion sur le LAN</span>
    <h2 class="screen-heading">${title}</h2>
    <div class="control-stack">
      <div class="toggle-group" role="group" aria-label="Mode de diffusion">
        <button type="button" class="toggle-btn ${!state.s4IsMulticast ? 'is-active-red' : ''}" id="s4-bcast">
          ${SCREEN4_COPY.broadcastLabel}
        </button>
        <button type="button" class="toggle-btn ${state.s4IsMulticast ? 'is-active-green' : ''}" id="s4-mcast">
          ${SCREEN4_COPY.multicastLabel}
        </button>
      </div>
      <button type="button" class="btn ${state.s4IsMulticast ? 'btn-success' : 'btn-danger'}" id="s4-send">
        ${SCREEN4_COPY.actionLabel}
      </button>
    </div>
  `;

  const explanationCard = document.createElement('section');
  explanationCard.className = `card explanation-card ${state.s4IsMulticast ? 'tone-green' : 'tone-red'}`;
  explanationCard.innerHTML = `
    <span class="section-tag">${state.s4IsMulticast ? 'IPv6 — Multicast ciblé (ff02::)' : 'IPv4 — Broadcast (255.255.255.255)'}</span>
    <p class="explanation-text">${state.s4IsMulticast ? SCREEN4_COPY.multicastText : SCREEN4_COPY.broadcastText}</p>
  `;

  sidePanelEl.append(controlsCard, explanationCard);

  controlsCard.querySelector('#s4-bcast')!.addEventListener('click', () => {
    state.s4IsMulticast = false;
    riveController.setBoolean('isMulticast', false);
    renderPanel();
  });

  controlsCard.querySelector('#s4-mcast')!.addEventListener('click', () => {
    state.s4IsMulticast = true;
    riveController.setBoolean('isMulticast', true);
    renderPanel();
  });

  controlsCard.querySelector('#s4-send')!.addEventListener('click', () => {
    riveController.fireTrigger('sendSignal');
  });
}

function renderScreen5(title: string): void {
  const card = document.createElement('section');
  card.className = 'card';

  const dotsHtml = [0, 1, 2]
    .map((idx) => {
      const cls =
        idx < state.s5Progress
          ? 'is-solved'
          : idx === state.s5Progress && state.s5Progress < 3
            ? 'is-current'
            : '';
      return `<span class="quiz-dot ${cls}" aria-hidden="true"></span>`;
    })
    .join('');

  const errorLabel =
    state.s5Errors === 0
      ? '0 erreur'
      : state.s5Errors === 1
        ? '1 erreur'
        : `${state.s5Errors} erreurs`;

  card.innerHTML = `
    <span class="section-tag">Écran 5 / 5 — Diagnostic final</span>
    <h2 class="screen-heading">${title}</h2>
    <div class="quiz-progress">
      <div class="quiz-meta">
        <span>Progression : ${state.s5Progress} / 3</span>
        <span class="error-pill ${state.s5Errors > 0 ? 'has-errors' : ''}">${errorLabel}</span>
      </div>
      <div class="quiz-dots">${dotsHtml}</div>
    </div>
  `;

  if (state.s5Progress < 3) {
    const q = SCREEN5_QUIZ[state.s5Progress];
    const qEl = document.createElement('p');
    qEl.className = 'quiz-question';
    qEl.textContent = `Question ${q.id}/3 : ${q.prompt}`;
    card.appendChild(qEl);

    const optionsStack = document.createElement('div');
    optionsStack.className = 'control-stack';

    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const alreadyWrong = state.s5WrongIndices.has(idx);
      btn.className = `btn quiz-option${alreadyWrong ? ' is-wrong' : ''}`;
      btn.disabled = alreadyWrong;
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        if (idx === q.correctIndex) {
          const nextProgress = (state.s5Progress + 1) as 1 | 2 | 3;
          state.s5Progress = nextProgress;
          state.s5WrongIndices.clear();
          state.s5Feedback = { kind: 'correct', text: q.correctFeedback };
          riveController.setNumber('progress', nextProgress);

          if (nextProgress === 3) {
            state.s5VictoryLaunched = true;
            clearVictoryTimer();
            victoryTimer = window.setTimeout(() => {
              victoryTimer = null;
              if (state.currentScreen === 5 && state.s5VictoryLaunched) {
                riveController.fireTrigger('launchVictory');
              }
            }, 350);
          }
          renderPanel();
        } else {
          state.s5Errors += 1;
          state.s5WrongIndices.add(idx);
          state.s5Feedback = {
            kind: 'wrong',
            text: q.wrongFeedback[idx] || 'Mauvaise réponse, réessayez !',
          };
          renderPanel();
        }
      });
      optionsStack.appendChild(btn);
    });

    card.appendChild(optionsStack);

    if (state.s5Feedback) {
      const fb = document.createElement('div');
      fb.className = `feedback-box ${state.s5Feedback.kind === 'correct' ? 'is-correct' : 'is-wrong'}`;
      fb.textContent = state.s5Feedback.text;
      card.appendChild(fb);
    }
  } else {
    if (state.s5Feedback) {
      const fb = document.createElement('div');
      fb.className = 'feedback-box is-correct';
      fb.textContent = state.s5Feedback.text;
      card.appendChild(fb);
    }

    const summaryText =
      state.s5Errors === 0
        ? 'Sans faute ! (0 erreur) — Tous les joueurs sont connectés en IPv6 natif avec résolution AAAA active. Le portail PixelForge est en ligne !'
        : `Diagnostic validé avec ${errorLabel} — Tous les joueurs sont connectés en IPv6 natif avec résolution AAAA active. Relancez le diagnostic pour viser le sans-faute !`;

    const banner = document.createElement('div');
    banner.className = 'victory-banner';
    banner.innerHTML = `
      <h3 class="victory-title">${SCREEN5_VICTORY_BANNER}</h3>
      <p class="victory-sub">${summaryText}</p>
      <button type="button" class="btn btn-success" id="s5-replay">Rejouer le diagnostic</button>
    `;
    banner.querySelector('#s5-replay')!.addEventListener('click', () => {
      // Full clean reset of both UI state and Screen5_Lobby artboard
      mountScreen(5);
    });
    card.appendChild(banner);
  }

  sidePanelEl.appendChild(card);
}

// Navigation buttons
btnPrev.addEventListener('click', () => {
  if (state.currentScreen > 1) {
    mountScreen((state.currentScreen - 1) as ScreenId);
  }
});

btnNext.addEventListener('click', () => {
  if (state.currentScreen < 5) {
    mountScreen((state.currentScreen + 1) as ScreenId);
  }
});

// Clean up Rive resources on page unload
window.addEventListener('beforeunload', () => {
  clearVictoryTimer();
  riveController.cleanup();
});

// Initial boot
mountScreen(1);
