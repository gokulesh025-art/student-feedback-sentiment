const form = document.querySelector('#support-form');
const input = document.querySelector('#support-message');
const send = document.querySelector('#send-message');
const reset = document.querySelector('#new-chat');
const transcript = document.querySelector('#transcript');
const welcome = document.querySelector('#welcome');
const status = document.querySelector('#chat-status');
const starters = document.querySelector('#starters');
let history = [];
let pending;

function setStatus(text = '', isError = false) {
  status.toggleAttribute('data-error', isError);
  status.textContent = text;
}

function addMessage(role, text, urgent = false) {
  const message = document.createElement('article');
  message.className = `message message-${role}`;
  if (urgent) message.classList.add('message-urgent');
  const speaker = document.createElement('h3');
  speaker.textContent = urgent ? 'Get human help now' : role === 'user' ? 'You' : 'ClassPulse AI';
  const body = document.createElement('p');
  body.textContent = text;
  message.append(speaker, body);
  transcript.append(message);
  transcript.scrollTop = transcript.scrollHeight;
  return message;
}

function setBusy(busy) {
  input.readOnly = busy;
  send.disabled = busy;
}

input.disabled = false;
setBusy(false);

for (const starter of starters.querySelectorAll('button')) {
  starter.disabled = false;
  starter.addEventListener('click', () => {
    input.value = starter.textContent;
    input.setCustomValidity('');
    input.focus();
    reset.disabled = false;
  });
}

input.addEventListener('input', () => {
  reset.disabled = !pending && !history.length && !input.value;
  input.setCustomValidity('');
});

reset.addEventListener('click', () => {
  pending?.abort();
  pending = undefined;
  history = [];
  setBusy(false);
  input.value = '';
  input.setCustomValidity('');
  transcript.replaceChildren(welcome);
  starters.hidden = false;
  setStatus('Chat cleared.');
  input.focus();
  reset.disabled = true;
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (pending) return;
  const text = input.value.trim();
  if (!text) {
    input.setCustomValidity('Enter a message to continue.');
    input.reportValidity();
    return;
  }

  const controller = new AbortController();
  pending = controller;
  const messages = [...history, { role: 'user', text }];
  const sent = addMessage('user', text);
  input.value = '';
  input.focus();
  setBusy(true);
  reset.disabled = false;
  starters.hidden = true;
  setStatus('Waiting for a reply…');

  try {
    const response = await fetch('/api/support', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(17_000)]),
    });
    const result = await response.json();
    if (pending !== controller) return;
    if (!response.ok || typeof result?.reply !== 'string' || !result.reply.trim() ||
        !['routine', 'urgent'].includes(result.safety)) throw new Error('Support reply unavailable');

    addMessage('assistant', result.reply, result.safety === 'urgent');
    history = [...messages, { role: 'assistant', text: result.reply }].slice(-8);
    setStatus();
  } catch {
    if (pending !== controller) return;
    sent.remove();
    input.value = text;
    setStatus('No reply came through. Your message is back in the box. You can try again or use the human support options.', true);
  } finally {
    if (pending === controller) {
      pending = undefined;
      setBusy(false);
    }
  }
});
