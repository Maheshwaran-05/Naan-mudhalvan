async function fetchItems() {
  const res = await fetch('/api/items');
  const items = await res.json();
  const list = document.getElementById('itemList');
  list.innerHTML = '';
  items.forEach(i => {
    const li = document.createElement('li');
    li.textContent = `${i.title} - ${i.body || ''}`;
    list.appendChild(li);
  });
}

document.getElementById('itemForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const body = document.getElementById('body').value.trim();
  if (!title) return;
  await fetch('/api/items', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ title, body }) });
  document.getElementById('title').value = '';
  document.getElementById('body').value = '';
  await fetchItems();
});

document.getElementById('callJava').addEventListener('click', async () => {
  const path = document.getElementById('javaPath').value.trim();
  const out = document.getElementById('javaResult');
  out.textContent = 'Calling...';
  try {
    const url = '/api/proxy?path=' + encodeURIComponent(path);
    const res = await fetch(url);
    const text = await res.text();
    try { out.textContent = JSON.stringify(JSON.parse(text), null, 2); }
    catch { out.textContent = text; }
  } catch (err) {
    out.textContent = 'Error: ' + err.message;
  }
});

// initial load
fetchItems();
