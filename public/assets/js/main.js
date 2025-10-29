const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle?.addEventListener('click', () => {
  navLinks?.classList.toggle('open');
});

const btnFetch = document.getElementById('btnFetch');
const getResult = document.getElementById('getResult');
btnFetch?.addEventListener('click', async () => {
  getResult.textContent = 'Loading...';
  try {
    const res = await fetch('/api/posts/1');
    const json = await res.json();
    getResult.textContent = JSON.stringify({ title: json.title }, null, 2);
  } catch (e) {
    getResult.textContent = 'Failed to fetch. ' + e;
  }
});

const postForm = document.getElementById('postForm');
const postResult = document.getElementById('postResult');
postForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  postResult.textContent = 'Submitting...';
  const title = document.getElementById('title')?.value || '';
  const body = document.getElementById('body')?.value || '';
  try {
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, body, userId: 101 })
    });
    const json = await res.json();
    postResult.textContent = JSON.stringify({ id: json.id, title: json.title }, null, 2);
  } catch (e2) {
    postResult.textContent = 'Failed to create. ' + e2;
  }
});

// Contact form -> Mongo
const contactFormEl = document.getElementById('contactForm');
const contactStatusEl = document.getElementById('contactStatus');
contactFormEl?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!contactStatusEl) return;
  contactStatusEl.textContent = 'Submitting...';
  const name = document.getElementById('name')?.value || '';
  const email = document.getElementById('email')?.value || '';
  const message = document.getElementById('message')?.value || '';
  try {
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Request failed');
    }
    contactStatusEl.textContent = 'Thanks! Your message was saved.';
  } catch (err) {
    contactStatusEl.textContent = 'Failed to submit. ' + err.message;
  }
});


