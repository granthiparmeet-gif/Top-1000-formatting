const SEARCH_TIMEOUT = 200;
const searchInput = document.getElementById('keyword-input');
const selectedKeyword = document.getElementById('selected-keyword');
const displayKeyword = document.getElementById('keyword-display');
const statContainers = Array.from(document.querySelectorAll('.stat-container'));

let keywords = [];
let timeoutId;
let currentEntry = null;
let activeStat = null;

const table = document.querySelector('.table');

const statMap = statContainers.reduce((acc, container) => {
  const kind = container.dataset.stat;
  const button = container.querySelector('.stat-button');
  const details = container.querySelector('.stat-details');
  acc[kind] = { button, details };
  button.addEventListener('click', () => {
    toggleStat(kind);
  });
  return acc;
}, {});

async function loadKeywords() {
  try {
    const response = await fetch('data/keywords.json');
    keywords = await response.json();
    renderForKeyword('');
  } catch (error) {
    console.error('Failed to load keywords', error);
  }
}

function renderForKeyword(value) {
  const normalized = value.trim().toLowerCase();
  const entry = normalized ? keywords.find((row) => row.keyword.toLowerCase() === normalized) : null;
  const displayValue = entry ? entry.keyword : normalized ? value.trim() : '—';

  selectedKeyword.textContent = displayValue || '—';
  displayKeyword.textContent = displayValue || '—';
  currentEntry = entry;
  activeStat = null;
  closeAllDetails();

  Object.entries(statMap).forEach(([kind, { button }]) => {
    const values = entry ? entry[kind] : [];
    button.textContent = values.length;
  });
}

function toggleStat(kind) {
  if (!currentEntry) {
    return;
  }
  if (activeStat && activeStat !== kind) {
    closeDetails(activeStat);
  }

  if (activeStat === kind) {
    closeDetails(kind);
    activeStat = null;
    return;
  }

  activeStat = kind;
  const { details } = statMap[kind];
  populateDetails(details, currentEntry[kind]);
  stretchDetail(details, statMap[kind]);
  details.classList.add('visible');
}

function closeDetails(kind) {
  const detail = statMap[kind]?.details;
  if (detail) {
    detail.classList.remove('visible');
    detail.style.left = '';
    detail.style.width = '';
    detail.style.right = '';
  }
}

function closeAllDetails() {
  Object.values(statMap).forEach(({ details }) => details.classList.remove('visible'));
}

function populateDetails(details, values) {
  details.innerHTML = '';
  const list = document.createElement('ul');
  if (!values || values.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'No matches';
    list.appendChild(empty);
  } else {
    values.forEach((word) => {
      const item = document.createElement('li');
      item.textContent = word;
      list.appendChild(item);
    });
  }
  details.appendChild(list);
}

function stretchDetail(details, mapEntry) {
  if (!table) {
    return;
  }
  const tableRect = table.getBoundingClientRect();
  const containerRect = mapEntry.button.closest('.stat-container').getBoundingClientRect();
  const left = tableRect.left - containerRect.left;
  const width = tableRect.width;
  details.style.left = `${left}px`;
  details.style.width = `${width}px`;
  details.style.right = 'auto';
}

function debounceRender(value) {
  if (timeoutId) {
    clearTimeout(timeoutId);
  }
  timeoutId = setTimeout(() => {
    renderForKeyword(value);
  }, SEARCH_TIMEOUT);
}

searchInput.addEventListener('input', (event) => debounceRender(event.target.value));

loadKeywords();
