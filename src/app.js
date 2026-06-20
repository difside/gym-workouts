import { CUSTOM_EXERCISES_KEY, HISTORY_KEY, LANGUAGE_KEY, SELECTED_DAY_KEY, STORAGE_KEY } from './config/storageKeys.js';
import { ICON_CLS, ICONS, exercises } from './data/exercises.js';
import { TEXT } from './data/translations.js';

mergeCustomExercises();

function buildRow(ex, type, index) {
  const row = document.createElement('div');
  row.className = 'exercise-row';
  const trackerKey = ex.id
    ? `${type}-${ex.id}`
    : `${type}-${index}-${ex.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const dayLabelKey = getDayLabelKey(type);
  const saved = normalizeTrackerRecord(trackerStore[trackerKey]);
  trackerStore[trackerKey] = saved;
  const mediaMarkup = renderExerciseMedia(ex);

  row.innerHTML = `
    <div class="row-header" role="button" tabindex="0" aria-expanded="false">
      <div class="row-icon ${ICON_CLS[type]}">${ICONS[type]}</div>
      <div class="row-info">
        <div class="row-name">${ex.name}</div>
        <div class="row-muscles" data-ar="${escapeAttr(ex.muscles.ar)}" data-en="${escapeAttr(ex.muscles.en)}">${ex.muscles[currentLang]}</div>
      </div>
      <span class="row-chevron">▼</span>
    </div>
    <div class="gif-panel" hidden>
      ${mediaMarkup}
      <div class="tracker" data-tracker-key="${trackerKey}" data-day-type="${type}" data-day-label-key="${dayLabelKey}" data-exercise-name="${escapeAttr(ex.name)}">
        <div class="tracker-title" data-i18n="trackerTitle">تسجيل التمرين</div>
        <div class="tracker-grid">
          <div class="tracker-field">
            <label data-i18n="sets">الجولات</label>
            <input type="number" min="1" step="1" inputmode="numeric" data-track-field="sets" value="${escapeAttr(saved.draft.sets || '')}" placeholder="3">
          </div>
          <div class="tracker-field">
            <label data-i18n="weight">الوزن</label>
            <input type="number" min="0" step="0.5" inputmode="decimal" data-track-field="weight" value="${escapeAttr(saved.draft.weight || '')}" placeholder="kg">
          </div>
          <div class="tracker-field">
            <label data-i18n="type">النوع</label>
            <select data-track-field="metricType">
              <option value="reps"${(saved.draft.metricType || 'reps') === 'reps' ? ' selected' : ''} data-i18n="reps">عدات</option>
              <option value="time"${saved.draft.metricType === 'time' ? ' selected' : ''} data-i18n="time">وقت</option>
            </select>
          </div>
          <div class="tracker-field">
            <label data-metric-label>${saved.draft.metricType === 'time' ? TEXT[currentLang].timeLabel : TEXT[currentLang].repsLabel}</label>
            <div class="time-input-wrap">
              <input type="text" inputmode="numeric" data-track-field="metricValue" value="${escapeAttr(formatMetricDraftValue(saved.draft))}" placeholder="${saved.draft.metricType === 'time' ? '00:45' : '12'}">
              <div class="time-stepper" aria-hidden="true">
                <button type="button" data-time-step="up">▲</button>
                <button type="button" data-time-step="down">▼</button>
              </div>
            </div>
          </div>
          <button type="button" class="save-set" data-save-set data-i18n="save">حفظ</button>
        </div>
        <div class="tracker-status" aria-live="polite"></div>
        <div class="set-list" data-set-list></div>
      </div>
    </div>
  `;

  const header = row.querySelector('.row-header');
  header.addEventListener('click', () => toggleRow(row));
  header.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleRow(row);
    }
  });

  initTracker(row, trackerKey);
  return row;
}

function getDayLabelKey(type) {
  if (type === 'warmup') return 'warmupHistory';
  if (type === 'cooldown') return 'cooldownHistory';
  if (type === 'daily') return 'dailyHistory';
  if (type === 'a') return 'dayAHistory';
  return 'dayBHistory';
}

function renderExerciseMedia(ex) {
  if (ex.videoFile) {
    return `
      <video class="exercise-video" controls preload="metadata" playsinline>
        <source src="${escapeAttr(ex.videoFile)}" type="video/mp4">
      </video>
    `;
  }

  if (ex.video) {
    if (/\.mp4($|\?)/i.test(ex.video)) {
      return `
        <video class="exercise-video" controls preload="metadata" playsinline>
          <source src="${escapeAttr(ex.video)}" type="video/mp4">
        </video>
      `;
    }

    return `
      <iframe class="exercise-video" src="${escapeAttr(ex.video)}" title="${escapeAttr(ex.name)}" loading="lazy"></iframe>
    `;
  }

  return `<img data-src="${escapeAttr(ex.gif || '')}" alt="${escapeAttr(ex.name)}">`;
}

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHTML(value) {
  return escapeAttr(value).replace(/'/g, '&#39;');
}

function t(key) {
  return TEXT[currentLang][key];
}

function formatMetricDraftValue(draft) {
  if (draft.metricType !== 'time') return draft.metricValue || '';
  return draft.metricValue ? formatDuration(normalizeTimeStep(parseTimeSeconds(draft.metricValue))) : '';
}

function normalizeTrackerRecord(record = {}) {
  return {
    draft: {
      sets: record.draft?.sets || (typeof record.sets === 'string' ? record.sets : ''),
      weight: record.draft?.weight || record.weight || '',
      metricType: record.draft?.metricType || record.metricType || 'reps',
      metricValue: record.draft?.metricValue || record.metricValue || ''
    },
    records: Array.isArray(record.records) ? record.records.map(item => ({
      ...item,
      elapsedSec: Number.isFinite(item.elapsedSec) ? item.elapsedSec : 0,
      targetSec: Number.isFinite(item.targetSec) ? item.targetSec : parseTimeSeconds(item.metricValue)
    })) : []
  };
}

function loadTrackerStore() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveTrackerStore() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trackerStore));
}

function loadHistoryStore() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch {
    return [];
  }
}

function saveHistoryStore() {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(historyStore));
}

function loadCustomExercises() {
  try {
    const saved = JSON.parse(localStorage.getItem(CUSTOM_EXERCISES_KEY)) || [];
    return Array.isArray(saved) ? saved.filter(isValidCustomExercise) : [];
  } catch {
    return [];
  }
}

function saveCustomExercises() {
  localStorage.setItem(CUSTOM_EXERCISES_KEY, JSON.stringify(customExercises));
}

function isValidCustomExercise(exercise) {
  return exercise
    && ['daily', 'a', 'b'].includes(exercise.type)
    && typeof exercise.name === 'string'
    && typeof exercise.gif === 'string'
    && exercise.muscles
    && typeof exercise.muscles.ar === 'string'
    && typeof exercise.muscles.en === 'string';
}

function mergeCustomExercises() {
  customExercises.forEach(exercise => {
    if (!exercises[exercise.type]) return;
    const exists = exercises[exercise.type].some(item => item.id === exercise.id);
    if (!exists) exercises[exercise.type].push(exercise);
  });
}

function initTracker(row, trackerKey) {
  const tracker = row.querySelector('.tracker');
  const metricType = tracker.querySelector('[data-track-field="metricType"]');
  const metricValue = tracker.querySelector('[data-track-field="metricValue"]');
  const metricLabel = tracker.querySelector('[data-metric-label]');
  const status = tracker.querySelector('.tracker-status');
  const saveButton = tracker.querySelector('[data-save-set]');

  function updateMetricText(resetRepsValue = false) {
    const isTime = metricType.value === 'time';
    tracker.classList.toggle('time-mode', isTime);
    metricLabel.textContent = isTime ? t('timeLabel') : t('repsLabel');
    metricValue.placeholder = isTime ? '00:45' : '12';
    metricValue.inputMode = 'numeric';

    if (isTime) {
      metricValue.value = metricValue.value ? formatDuration(normalizeTimeStep(parseTimeSeconds(metricValue.value))) : '';
    } else if (resetRepsValue) {
      metricValue.value = '0';
      trackerStore[trackerKey] = normalizeTrackerRecord(trackerStore[trackerKey]);
      trackerStore[trackerKey].draft.metricValue = '0';
      saveTrackerStore();
    }
  }

  function saveTrackerField(event) {
    const field = event.target.dataset.trackField;
    if (!field) return;

    trackerStore[trackerKey] = normalizeTrackerRecord(trackerStore[trackerKey]);
    trackerStore[trackerKey].draft[field] = field === 'metricValue' && metricType.value === 'time'
      ? event.target.value
      : event.target.value;
    saveTrackerStore();

    if (field === 'metricType') updateMetricText(metricType.value === 'reps');
  }

  function stepMetricField(direction) {
    const isTime = metricType.value === 'time';
    const currentValue = isTime ? normalizeTimeStep(parseTimeSeconds(metricValue.value)) : Number.parseInt(metricValue.value || '0', 10);
    const safeCurrentValue = Number.isFinite(currentValue) ? currentValue : 0;
    const nextValue = Math.max(0, safeCurrentValue + direction * (isTime ? 15 : 1));
    metricValue.value = isTime ? formatDuration(nextValue) : String(nextValue);
    trackerStore[trackerKey] = normalizeTrackerRecord(trackerStore[trackerKey]);
    trackerStore[trackerKey].draft.metricValue = metricValue.value;
    saveTrackerStore();
  }

  saveButton.addEventListener('click', () => saveCurrentSets(tracker, trackerKey));
  tracker.addEventListener('click', event => {
    const timeStepButton = event.target.closest('[data-time-step]');
    if (timeStepButton) {
      stepMetricField(timeStepButton.dataset.timeStep === 'up' ? 1 : -1);
      return;
    }

    const startButton = event.target.closest('[data-start-set]');
    if (startButton) {
      startExerciseTimer(trackerKey, startButton.dataset.startSet);
      return;
    }

    const checkButton = event.target.closest('[data-set-check]');
    if (!checkButton) return;

    const recordId = checkButton.dataset.setCheck;
    const saved = normalizeTrackerRecord(trackerStore[trackerKey]);
    const record = saved.records.find(item => item.id === recordId);
    if (!record) return;

    record.done = !record.done;
    stopExerciseTimer(record.id);
    trackerStore[trackerKey] = saved;
    saveTrackerStore();
    renderSetList(tracker, trackerKey);
    checkWorkoutAutoFinish();
  });
  tracker.addEventListener('input', saveTrackerField);
  tracker.addEventListener('change', saveTrackerField);
  metricValue.addEventListener('blur', () => {
    if (metricType.value !== 'time') return;
    metricValue.value = metricValue.value ? formatDuration(normalizeTimeStep(parseTimeSeconds(metricValue.value))) : '';
    trackerStore[trackerKey] = normalizeTrackerRecord(trackerStore[trackerKey]);
    trackerStore[trackerKey].draft.metricValue = metricValue.value;
    saveTrackerStore();
  });
  metricValue.addEventListener('keydown', event => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      stepMetricField(event.key === 'ArrowUp' ? 1 : -1);
    }
  });
  metricValue.addEventListener('wheel', event => {
    if (document.activeElement !== metricValue) return;
    event.preventDefault();
    stepMetricField(event.deltaY < 0 ? 1 : -1);
  }, { passive: false });

  updateMetricText();
  renderSetList(tracker, trackerKey);
}

function saveCurrentSets(tracker, trackerKey) {
  const saved = normalizeTrackerRecord(trackerStore[trackerKey]);
  const draft = saved.draft;
  const count = Number.parseInt(draft.sets, 10);
  const status = tracker.querySelector('.tracker-status');

  if (!Number.isFinite(count) || count < 1) {
    showStatus(tracker, t('invalidSet'));
    return;
  }

  saved.records.forEach(record => stopExerciseTimer(record.id));
  saved.records = [];

  for (let i = 0; i < count; i += 1) {
    const metricType = draft.metricType || 'reps';
    const targetSec = metricType === 'time' ? normalizeTimeStep(parseTimeSeconds(draft.metricValue)) : 0;
    const metricValue = metricType === 'time' ? formatDuration(targetSec) : draft.metricValue;
    if (metricType === 'time') draft.metricValue = metricValue;

    saved.records.push({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}-${i}`,
      setNumber: i + 1,
      dayType: tracker.dataset.dayType,
      dayLabelKey: tracker.dataset.dayLabelKey,
      exerciseName: tracker.dataset.exerciseName,
      weight: draft.weight,
      metricType,
      metricValue,
      targetSec,
      elapsedSec: 0,
      done: false
    });
  }

  trackerStore[trackerKey] = saved;
  saveTrackerStore();
  renderSetList(tracker, trackerKey);
  status.textContent = t('saved');
  showStatus(tracker, t('saved'));
  updateWorkoutTimerUI();
}

function showStatus(tracker, message) {
  const status = tracker.querySelector('.tracker-status');
  status.textContent = message;
  window.clearTimeout(tracker.saveMessageTimer);
  tracker.saveMessageTimer = window.setTimeout(() => {
    status.textContent = '';
  }, 1400);
}

function renderSetList(tracker, trackerKey) {
  const setList = tracker.querySelector('[data-set-list]');
  const saved = normalizeTrackerRecord(trackerStore[trackerKey]);

  if (!saved.records.length) {
    setList.innerHTML = `<div class="set-empty">${t('emptySets')}</div>`;
    return;
  }

  setList.innerHTML = saved.records.map(record => {
    const metricLabel = record.metricType === 'time' ? t('timeLabel') : t('repsLabel');
    const metricValue = record.metricType === 'time' ? formatDuration(record.targetSec || parseTimeSeconds(record.metricValue)) : (record.metricValue || '-');
    const weight = record.weight || '-';
    const status = record.done ? t('completed') : t('pending');
    const timerControls = record.metricType === 'time' ? `
      <div class="set-timer">
        <button type="button" class="set-start" data-start-set="${escapeAttr(record.id)}"${record.done ? ' disabled' : ''}>${exerciseTimers[record.id] ? t('runningExercise') : t('startExercise')}</button>
        <span class="set-elapsed">${t('elapsed')}: ${formatDuration(record.elapsedSec || 0)} / ${t('target')}: ${formatDuration(record.targetSec || parseTimeSeconds(record.metricValue))}</span>
      </div>
    ` : '';

    return `
      <div class="set-row${record.done ? ' done' : ''}">
        <button type="button" class="set-check" data-set-check="${escapeAttr(record.id)}" aria-label="${escapeAttr(status)}">✓</button>
        <div class="set-details">
          <span>${t('setLabel')} ${record.setNumber}</span>
          <span>${t('weight')}: ${escapeHTML(weight)} ${t('kg')}</span>
          <span>${metricLabel}: ${escapeHTML(metricValue)}</span>
          <span>${status}</span>
          ${timerControls}
        </div>
      </div>
    `;
  }).join('');
}

function parseTimeSeconds(value) {
  const rawValue = String(value || '').trim();
  if (!rawValue) return 0;

  if (rawValue.includes(':')) {
    const [minutes = '0', seconds = '0'] = rawValue.split(':');
    const parsedMinutes = Number.parseInt(minutes, 10);
    const parsedSeconds = Number.parseInt(seconds, 10);
    const totalSeconds = (Number.isFinite(parsedMinutes) ? parsedMinutes * 60 : 0)
      + (Number.isFinite(parsedSeconds) ? parsedSeconds : 0);
    return Math.max(0, totalSeconds);
  }

  const seconds = Number.parseInt(rawValue, 10);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
}

function normalizeTimeStep(seconds) {
  const safeSeconds = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  return Math.round(safeSeconds / 15) * 15;
}

function formatDuration(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function startExerciseTimer(trackerKey, recordId) {
  const saved = normalizeTrackerRecord(trackerStore[trackerKey]);
  const record = saved.records.find(item => item.id === recordId);
  if (!record || record.metricType !== 'time' || record.done || exerciseTimers[recordId]) return;

  const targetSec = record.targetSec || parseTimeSeconds(record.metricValue);
  if (!targetSec) return;

  record.targetSec = targetSec;
  trackerStore[trackerKey] = saved;
  saveTrackerStore();

  const startedAt = Date.now() - (record.elapsedSec || 0) * 1000;
  exerciseTimers[recordId] = window.setInterval(() => {
    const latest = normalizeTrackerRecord(trackerStore[trackerKey]);
    const latestRecord = latest.records.find(item => item.id === recordId);
    if (!latestRecord) {
      stopExerciseTimer(recordId);
      return;
    }

    latestRecord.elapsedSec = Math.floor((Date.now() - startedAt) / 1000);
    if (latestRecord.elapsedSec >= targetSec) {
      latestRecord.elapsedSec = targetSec;
      latestRecord.done = true;
      stopExerciseTimer(recordId);
    }

    trackerStore[trackerKey] = latest;
    saveTrackerStore();
    renderTrackerByKey(trackerKey);
    checkWorkoutAutoFinish();
  }, 1000);

  renderTrackerByKey(trackerKey);
}

function stopExerciseTimer(recordId) {
  if (!exerciseTimers[recordId]) return;
  window.clearInterval(exerciseTimers[recordId]);
  delete exerciseTimers[recordId];
}

function stopAllExerciseTimers() {
  Object.keys(exerciseTimers).forEach(stopExerciseTimer);
}

function renderTrackerByKey(trackerKey) {
  const tracker = Array.from(document.querySelectorAll('.tracker'))
    .find(element => element.dataset.trackerKey === trackerKey);
  if (tracker) renderSetList(tracker, trackerKey);
}

function initWorkoutTimer() {
  document.querySelector('[data-workout-start]').addEventListener('click', () => {
    if (workoutTimer.running) {
      resetWorkoutTimer();
      return;
    }
    startWorkoutTimer();
  });
  document.querySelector('[data-workout-finish]').addEventListener('click', () => finishWorkoutTimer('workoutFinished'));
  updateWorkoutTimerUI();
}

function startWorkoutTimer() {
  if (workoutTimer.finished) workoutTimer.elapsedSec = 0;
  workoutTimer.running = true;
  workoutTimer.finished = false;
  workoutTimer.historyRecorded = false;
  workoutTimer.startedAt = Date.now() - workoutTimer.elapsedSec * 1000;
  window.clearInterval(workoutTimer.interval);
  workoutTimer.interval = window.setInterval(() => {
    workoutTimer.elapsedSec = Math.floor((Date.now() - workoutTimer.startedAt) / 1000);
    updateWorkoutTimerUI('workoutRunning');
    checkWorkoutAutoFinish();
  }, 1000);
  updateWorkoutTimerUI('workoutRunning');
  checkWorkoutAutoFinish();
}

function resetWorkoutTimer() {
  workoutTimer.running = false;
  workoutTimer.finished = false;
  workoutTimer.historyRecorded = false;
  workoutTimer.startedAt = null;
  workoutTimer.elapsedSec = 0;
  window.clearInterval(workoutTimer.interval);
  workoutTimer.interval = null;
  resetCompletedWorkoutRecords();
  updateWorkoutTimerUI();
}

function finishWorkoutTimer(messageKey = 'workoutFinished') {
  if (workoutTimer.running && workoutTimer.startedAt) {
    workoutTimer.elapsedSec = Math.floor((Date.now() - workoutTimer.startedAt) / 1000);
  }
  const shouldRecordHistory = workoutTimer.running || workoutTimer.elapsedSec > 0;
  workoutTimer.running = false;
  workoutTimer.finished = true;
  window.clearInterval(workoutTimer.interval);
  workoutTimer.interval = null;
  if (shouldRecordHistory && !workoutTimer.historyRecorded) {
    recordWorkoutHistory();
    workoutTimer.historyRecorded = true;
  }
  resetCompletedWorkoutRecords();
  updateWorkoutTimerUI(messageKey);
}

function updateWorkoutTimerUI(messageKey = '') {
  const elapsed = document.querySelector('[data-workout-elapsed]');
  const status = document.querySelector('[data-workout-status]');
  const startButton = document.querySelector('[data-workout-start]');

  elapsed.textContent = formatDuration(workoutTimer.elapsedSec);
  status.textContent = messageKey ? t(messageKey) : '';
  startButton.textContent = workoutTimer.running ? t('resetWorkout') : t('startWorkout');
}

function checkWorkoutAutoFinish() {
  return;
}

function allSavedRecordsComplete() {
  const allRecords = Object.values(trackerStore)
    .flatMap(record => normalizeTrackerRecord(record).records);

  return allRecords.length > 0 && allRecords.every(record => record.done);
}

function recordWorkoutHistory() {
  const records = Object.values(trackerStore).flatMap(record => normalizeTrackerRecord(record).records);
  if (!records.length) return;
  const completedRecords = records.filter(record => record.done);

  historyStore.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    finishedAt: new Date().toISOString(),
    durationSec: workoutTimer.elapsedSec,
    totalSets: records.length,
    completedSets: completedRecords.length,
    details: buildHistoryDetails(completedRecords)
  });
  saveHistoryStore();
  renderHistory();
}

function resetCompletedWorkoutRecords() {
  let changed = false;
  stopAllExerciseTimers();

  Object.keys(trackerStore).forEach(trackerKey => {
    const saved = normalizeTrackerRecord(trackerStore[trackerKey]);
    saved.records.forEach(record => {
      if (!record.done) return;
      record.done = false;
      record.elapsedSec = 0;
      changed = true;
    });
    trackerStore[trackerKey] = saved;
  });

  if (!changed) return;
  saveTrackerStore();
  document.querySelectorAll('.tracker').forEach(tracker => {
    renderSetList(tracker, tracker.dataset.trackerKey);
  });
}

function buildHistoryDetails(records) {
  const dayOrder = ['warmup', 'daily', 'a', 'b', 'cooldown'];
  const groups = {};

  records.forEach(record => {
    const dayType = record.dayType || 'daily';
    const dayLabelKey = record.dayLabelKey || getDayLabelKey(dayType);
    const exerciseName = record.exerciseName || '-';
    const exerciseKey = `${dayType}:${exerciseName}`;

    groups[dayType] = groups[dayType] || { dayType, dayLabelKey, exercises: {} };
    groups[dayType].exercises[exerciseKey] = groups[dayType].exercises[exerciseKey] || {
      name: exerciseName,
      sets: []
    };
    groups[dayType].exercises[exerciseKey].sets.push({
      weight: record.weight || '-',
      metricType: record.metricType || 'reps',
      metricValue: record.metricType === 'time'
        ? formatDuration(record.targetSec || parseTimeSeconds(record.metricValue))
        : (record.metricValue || '-')
    });
  });

  return dayOrder
    .filter(dayType => groups[dayType])
    .map(dayType => ({
      dayType,
      dayLabelKey: groups[dayType].dayLabelKey,
      exercises: Object.values(groups[dayType].exercises)
    }));
}

function renderHistory() {
  const historyList = document.querySelector('[data-history-list]');
  if (!historyList) return;

  if (!historyStore.length) {
    historyList.innerHTML = `<div class="history-empty">${t('historyEmpty')}</div>`;
    return;
  }

  historyList.innerHTML = historyStore.map(item => {
    const finishedDate = new Date(item.finishedAt);
    const date = finishedDate.toLocaleDateString(currentLang === 'ar' ? 'ar' : 'en');
    const time = finishedDate.toLocaleTimeString(currentLang === 'ar' ? 'ar' : 'en', { hour: '2-digit', minute: '2-digit' });

    return `
      <div class="history-card">
        <button type="button" class="history-summary-button" data-history-toggle aria-expanded="false">
          <div class="history-head">
            <span>${escapeHTML(date)}</span>
            <span>${escapeHTML(time)}</span>
            <span class="history-chevron">▼</span>
          </div>
          <div class="history-meta">${t('finishedAt')}: ${escapeHTML(date)} ${escapeHTML(time)}</div>
          <div class="history-summary">
            <span>${t('duration')}: ${formatDuration(item.durationSec)}</span>
            <span>${t('totalSets')}: ${item.totalSets}</span>
            <span>${t('completedSets')}: ${item.completedSets}</span>
          </div>
        </button>
        ${renderHistoryDetails(item.details || [], true)}
      </div>
    `;
  }).join('');
}

function renderHistoryDetails(details, isHidden = false) {
  if (!details.length) return `<div class="history-detail"${isHidden ? ' hidden' : ''}><div class="history-empty">${t('noCompletedSets')}</div></div>`;

  return `
    <div class="history-detail"${isHidden ? ' hidden' : ''}>
      ${details.map(day => `
        <div class="history-day">
          <div class="history-day-title">${t(day.dayLabelKey)}</div>
          ${day.exercises.map(exercise => renderHistoryExercise(exercise)).join('')}
        </div>
      `).join('')}
    </div>
  `;
}

function renderHistoryExercise(exercise) {
  const completedSets = exercise.sets.length;
  const setGroups = {};

  exercise.sets.forEach(set => {
    const metricLabel = set.metricType === 'time' ? t('timeLabel') : t('repsLabel');
    const key = `${set.weight}|${metricLabel}|${set.metricValue}`;
    setGroups[key] = setGroups[key] || {
      count: 0,
      weight: set.weight,
      metricLabel,
      metricValue: set.metricValue
    };
    setGroups[key].count += 1;
  });

  const detailText = Object.values(setGroups).map(group =>
    `${group.count} x ${t('weight')}: ${escapeHTML(group.weight)} ${t('kg')} · ${group.metricLabel}: ${escapeHTML(group.metricValue)}`
  ).join('<br>');

  return `
    <div class="history-exercise">
      <div class="history-exercise-title">${escapeHTML(exercise.name)}</div>
      <div class="history-exercise-meta">${t('completedSets')}: ${completedSets}</div>
      <div class="history-exercise-meta">${detailText}</div>
    </div>
  `;
}

function initCustomWorkoutForm() {
  const form = document.querySelector('[data-custom-workout-form]');
  if (!form) return;

  form.addEventListener('submit', async event => {
    event.preventDefault();

    const formData = new FormData(form);
    const type = formData.get('day') || 'daily';
    const name = String(formData.get('name') || '').trim();
    const muscles = String(formData.get('muscles') || '').trim();
    const gifUrl = String(formData.get('gifUrl') || '').trim();
    const gifFile = form.querySelector('[name="gifFile"]').files[0];
    const status = form.querySelector('[data-custom-workout-status]');

    if (!name || !muscles) return;

    let gif = gifUrl;
    if (!gif && gifFile) {
      try {
        gif = await readFileAsDataURL(gifFile);
      } catch {
        status.textContent = t('workoutInvalidFile');
        return;
      }
    }

    if (!gif) {
      status.textContent = t('workoutMissingGif');
      return;
    }

    const exercise = {
      id: `custom-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      type,
      name,
      muscles: { ar: muscles, en: muscles },
      gif
    };

    customExercises.push(exercise);
    exercises[type].push(exercise);
    saveCustomExercises();
    renderExerciseList(type);
    applyLanguage();
    form.reset();
    status.textContent = t('workoutAdded');
    window.clearTimeout(form.statusTimer);
    form.statusTimer = window.setTimeout(() => {
      status.textContent = '';
    }, 1800);
  });
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result));
    reader.addEventListener('error', reject);
    reader.readAsDataURL(file);
  });
}

function renderExerciseLists() {
  ['warmup','daily','a','b','cooldown'].forEach(renderExerciseList);
}

function renderExerciseList(type) {
  const list = document.getElementById(type + '-list');
  if (!list) return;

  list.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px';
  exercises[type].forEach((ex, index) => wrap.appendChild(buildRow(ex, type, index)));
  list.appendChild(wrap);
}

function initDaySelector() {
  const savedDay = localStorage.getItem(SELECTED_DAY_KEY);
  const selectedDay = savedDay === 'b' ? 'b' : 'a';
  const selectedInput = document.querySelector(`[name="selected-day"][value="${selectedDay}"]`);
  if (selectedInput) selectedInput.checked = true;

  document.querySelectorAll('[name="selected-day"]').forEach(input => {
    input.addEventListener('change', () => {
      if (!input.checked) return;
      localStorage.setItem(SELECTED_DAY_KEY, input.value);
      applySelectedDay(input.value);
    });
  });

  applySelectedDay(selectedDay);
}

function applySelectedDay(day) {
  const selectedDay = day === 'b' ? 'b' : 'a';
  document.querySelectorAll('[data-day-section]').forEach(section => {
    section.hidden = section.dataset.daySection !== selectedDay;
  });
}

function initCollapsibleSections() {
  document.querySelectorAll('[data-tab-panel="new"] > section').forEach((section, index) => {
    const label = section.querySelector('.section-label');
    const content = Array.from(section.children).find(child => child !== label);
    if (!label || !content || label.querySelector('[data-section-collapse]')) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'section-collapse';
    button.dataset.sectionCollapse = String(index);
    button.setAttribute('aria-expanded', 'true');
    button.textContent = '▲';
    label.appendChild(button);

    button.addEventListener('click', event => {
      event.stopPropagation();
      const isCollapsed = section.classList.toggle('collapsed');
      content.hidden = isCollapsed;
      button.textContent = isCollapsed ? '▼' : '▲';
      button.setAttribute('aria-expanded', String(!isCollapsed));
    });
  });
}

function initTabs() {
  document.querySelectorAll('[data-tab-button]').forEach(button => {
    button.addEventListener('click', () => setActiveTab(button.dataset.tabButton));
  });
  document.querySelector('[data-history-list]').addEventListener('click', event => {
    const toggle = event.target.closest('[data-history-toggle]');
    if (!toggle) return;

    const card = toggle.closest('.history-card');
    const detail = card.querySelector('.history-detail');
    const isOpen = card.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    detail.hidden = !isOpen;
  });
}

function setActiveTab(tabName) {
  document.querySelectorAll('[data-tab-button]').forEach(button => {
    button.classList.toggle('active', button.dataset.tabButton === tabName);
  });
  document.querySelectorAll('[data-tab-panel]').forEach(panel => {
    panel.hidden = panel.dataset.tabPanel !== tabName;
  });
  if (tabName === 'history') renderHistory();
}

function toggleRow(row) {
  const header = row.querySelector('.row-header');
  const panel = row.querySelector('.gif-panel');
  const img = panel.querySelector('img');
  const isOpen = row.classList.contains('open');

  if (isOpen) {
    row.classList.remove('open');
    header.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
  } else {
    row.classList.add('open');
    header.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    // lazy load: only set src when first opened
    if (img && img.dataset.src) {
      img.src = img.dataset.src;
      delete img.dataset.src;
    }
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function initLanguageToggle() {
  document.querySelectorAll('[data-lang]').forEach(button => {
    button.addEventListener('click', () => setLanguage(button.dataset.lang));
  });
}

function setLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'ar';
  localStorage.setItem(LANGUAGE_KEY, currentLang);
  applyLanguage();
}

function applyLanguage() {
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';

  document.querySelectorAll('[data-lang]').forEach(button => {
    button.classList.toggle('active', button.dataset.lang === currentLang);
  });
  document.querySelectorAll('[data-i18n]').forEach(element => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll('.row-muscles').forEach(element => {
    element.textContent = currentLang === 'ar' ? element.dataset.ar : element.dataset.en;
  });
  document.querySelectorAll('.tracker').forEach(tracker => {
    const metricType = tracker.querySelector('[data-track-field="metricType"]');
    const metricLabel = tracker.querySelector('[data-metric-label]');
    const metricValue = tracker.querySelector('[data-track-field="metricValue"]');

    if (metricType && metricLabel && metricValue) {
      const isTime = metricType.value === 'time';
      tracker.classList.toggle('time-mode', isTime);
      metricLabel.textContent = isTime ? t('timeLabel') : t('repsLabel');
      metricValue.placeholder = isTime ? '00:45' : '12';
      if (isTime && metricValue.value) {
        metricValue.value = formatDuration(normalizeTimeStep(parseTimeSeconds(metricValue.value)));
      }
    }
    renderSetList(tracker, tracker.dataset.trackerKey);
  });
  updateWorkoutTimerUI(workoutTimer.running ? 'workoutRunning' : '');
  renderHistory();
}

renderExerciseLists();
initLanguageToggle();
initTabs();
initWorkoutTimer();
initDaySelector();
initCollapsibleSections();
initCustomWorkoutForm();
renderHistory();
applyLanguage();

window.addEventListener('scroll', () => {
  document.getElementById('scrollTop').classList.toggle('visible', window.scrollY > 300);
});