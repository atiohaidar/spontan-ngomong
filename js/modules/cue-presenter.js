/*
  Spontan Ngomong - Presenter Cue Cards Module (Mode Ngajar)
  Handles sequential presenter deck, glanceable key triggers, and tap-to-expand deep script details.
*/

import { TEACHING_DECK } from './topics-data.js';
import { loadTeachingStep, saveTeachingStep } from './storage.js';

let currentStepIndex = 0;
let isDetailExpanded = false;

export function initCuePresenter() {
  currentStepIndex = loadTeachingStep();
  if (currentStepIndex < 0 || currentStepIndex >= TEACHING_DECK.length) {
    currentStepIndex = 0;
  }
}

export function getCurrentStep() {
  return TEACHING_DECK[currentStepIndex] || TEACHING_DECK[0];
}

export function getStepIndex() {
  return currentStepIndex;
}

export function getTotalSteps() {
  return TEACHING_DECK.length;
}

export function nextStep() {
  if (currentStepIndex < TEACHING_DECK.length - 1) {
    currentStepIndex++;
  } else {
    currentStepIndex = 0; // Loop back to start
  }
  isDetailExpanded = false;
  saveTeachingStep(currentStepIndex);
  return getCurrentStep();
}

export function prevStep() {
  if (currentStepIndex > 0) {
    currentStepIndex--;
  } else {
    currentStepIndex = TEACHING_DECK.length - 1;
  }
  isDetailExpanded = false;
  saveTeachingStep(currentStepIndex);
  return getCurrentStep();
}

export function resetPresenter() {
  currentStepIndex = 0;
  isDetailExpanded = false;
  saveTeachingStep(0);
  return getCurrentStep();
}

export function toggleDetailExpand() {
  isDetailExpanded = !isDetailExpanded;
  return isDetailExpanded;
}

export function getIsDetailExpanded() {
  return isDetailExpanded;
}

export function renderPresenterCard(container, item) {
  if (!container || !item) return;

  const glanceHtml = (item.glanceClues || []).map(clue => {
    // Parse bold markdown **text** to HTML
    const formatted = clue.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    return `<li class="cue-bullet-item">${formatted}</li>`;
  }).join('');

  container.innerHTML = `
    <div class="presenter-card-wrapper">
      <div class="presenter-step-badge" aria-label="Langkah ${item.stepNumber} dari ${item.totalSteps}">${item.stepNumber}/${item.totalSteps}</div>
      <h3 class="presenter-step-title">${item.title}</h3>

      <!-- Clue yang dibaca sekilas, bisa diketuk untuk membuka script -->
      <div class="presenter-glance-box" id="presenter-glance-trigger">
        <ul class="cue-bullet-list">
          ${glanceHtml}
        </ul>
      </div>

      <div class="presenter-deep-script ${isDetailExpanded ? 'show' : ''}" id="presenter-deep-script">
        ${item.deepScript}
      </div>

      <button class="btn toggle-script-btn" id="toggle-script-btn" type="button" aria-expanded="${isDetailExpanded}" aria-controls="presenter-deep-script">${isDetailExpanded ? 'Tutup script' : 'Buka script'}</button>

    </div>
  `;

  // Attach internal card click handlers
  const glanceTrigger = container.querySelector('#presenter-glance-trigger');
  const toggleBtn = container.querySelector('#toggle-script-btn');

  const handleToggle = (e) => {
    e.stopPropagation();
    toggleDetailExpand();
    renderPresenterCard(container, item);
  };

  if (glanceTrigger) glanceTrigger.addEventListener('click', handleToggle);
  if (toggleBtn) toggleBtn.addEventListener('click', handleToggle);
}
