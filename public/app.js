const examples = {
  positive: 'The hands-on activities made the material click for me. I really appreciated how clearly the instructor explained the harder concepts.',
  neutral: 'Lectures took place on Tuesdays and Thursdays. Slides were posted on the course website after each class.',
  negative: 'The assignment instructions were confusing, and I felt frustrated waiting so long for feedback.',
};

const form = document.querySelector('#feedback-form');
const feedback = document.querySelector('#feedback');
const clear = document.querySelector('#clear');
const count = document.querySelector('#count');
const submit = document.querySelector('#analyze');
const submitText = submit.querySelector('span');
const views = ['empty', 'loading', 'result', 'error-state'].map((id) => document.getElementById(id));
let activeRequest;

function show(view) {
  for (const section of views) section.hidden = section.id !== view;
  submit.disabled = view === 'loading';
  submitText.textContent = view === 'loading' ? 'Analyzing feedback…' : 'Analyze feedback';
}

function updateInput() {
  feedback.setCustomValidity('');
  count.textContent = `${feedback.value.length.toLocaleString('en-US')} / 2,000`;
  clear.hidden = feedback.value.length === 0;
  activeRequest?.abort();
  activeRequest = undefined;
  show('empty');
}

function showResult({ sentiment, explanation, method }) {
  const basic = method === 'basic';
  document.querySelector('#result-label').className = `result-label ${sentiment}`;
  document.querySelector('#result-icon').setAttribute('href', `#${sentiment}`);
  document.querySelector('#sentiment').textContent = sentiment;
  document.querySelector('#explanation').textContent = explanation;
  document.querySelector('#result-caption').textContent = basic ? 'BASIC ESTIMATE' : 'DETECTED SENTIMENT';
  document.querySelector('#result-note').textContent = basic
    ? 'AI analysis is unavailable. This estimate uses English word cues and can miss context.'
    : 'AI can miss context or sarcasm. Review the original feedback before acting.';
  show('result');
}

feedback.addEventListener('input', updateInput);
for (const button of document.querySelectorAll('[data-example]')) {
  button.addEventListener('click', () => {
    feedback.value = examples[button.dataset.example];
    updateInput();
    feedback.focus();
  });
}
clear.addEventListener('click', () => {
  feedback.value = '';
  updateInput();
  feedback.focus();
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (activeRequest) return;
  const text = feedback.value.trim();
  if (!text) {
    feedback.setCustomValidity('Enter a student comment before analyzing.');
    feedback.reportValidity();
    return;
  }

  const request = new AbortController();
  activeRequest = request;
  show('loading');
  const timeout = setTimeout(() => request.abort(), 18_000);
  let failureMessage = 'The service is temporarily unavailable. Try again in a moment.';
  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ feedback: text }),
      signal: request.signal,
    });
    if (!response.ok) {
      if (response.status === 429) failureMessage = 'Too many requests. Wait a moment and try again.';
      throw new Error('Analysis request failed');
    }
    const result = await response.json();
    if (activeRequest === request) showResult(result);
  } catch (error) {
    if (activeRequest !== request) return;
    document.querySelector('#error-message').textContent = error.name === 'AbortError'
      ? 'The request timed out. Try again in a moment.'
      : failureMessage;
    show('error-state');
  } finally {
    clearTimeout(timeout);
    if (activeRequest === request) activeRequest = undefined;
  }
});

updateInput();
