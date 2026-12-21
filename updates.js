import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabase = createClient(
  'https://ksjcnhkzunuqqpekmfoo.supabase.co',
  'sb_publishable_LCXZhV5CY7e6UTQF2iLRWw_YoBwhFVA'
);

let activeFilter = 'All';

async function loadUpdates() {
  const { data, error } = await supabase
    .from('updates')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Updates fetch error:', error.message);
    return [];
  }
  return data || [];
}

function renderUpdates(updates) {
  const list = document.getElementById('updatesList');
  list.innerHTML = '';
  const shown = updates.filter(u => activeFilter === 'All' || u.category === activeFilter);

  if (!shown.length) {
    list.innerHTML = '<div class="panel"><p class="muted">No updates here yet. Check back soon.</p></div>';
    return;
  }

  shown.forEach(u => {
    const card = document.createElement('div');
    card.className = 'panel update-card';
    card.innerHTML = `
      <p class="update-meta">${u.category} · ${new Date(u.date).toLocaleDateString()}</p>
      <h3>${u.title}</h3>
      <p>${u.text}</p>
      ${u.link ? `<a class="btn btn-ghost" href="${u.link}" target="_blank" rel="noopener">${u.link_label || 'Read more'}</a>` : ''}
    `;
    list.append(card);
  });
}

async function init() {
  const updates = await loadUpdates();
  renderUpdates(updates);

  document.getElementById('updateFilters').addEventListener('click', e => {
    if (e.target.classList.contains('pill')) {
      document.querySelectorAll('#updateFilters .pill').forEach(p => p.classList.remove('active'));
      e.target.classList.add('active');
      activeFilter = e.target.dataset.filter;
      renderUpdates(updates);
    }
  });
}

init();
