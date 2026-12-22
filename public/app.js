const API = '/api';
const tokenKey = 'staj_token';
const el = (id) => document.getElementById(id);
const getToken = () => localStorage.getItem(tokenKey);

function setAuthState(token, userText = '') {
  if (token) {
    localStorage.setItem(tokenKey, token);
    el('authCard')?.classList.add('hidden');
    el('appSection')?.classList.remove('hidden');
    if (el('userInfo')) el('userInfo').textContent = userText;
    loadInternships();
    loadApplications();
  } else {
    localStorage.removeItem(tokenKey);
    el('authCard')?.classList.remove('hidden');
    el('appSection')?.classList.add('hidden');
  }
}

async function authRequest(path, body) {
  el('authMsg').textContent = 'Gönderiliyor...';
  el('authMsg').classList.remove('err');
  try {
    const res = await fetch(API + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || data.error || `HTTP ${res.status}`);
    const token = data.token || data.accessToken || data.data?.token;
    if (!token) {
      el('authMsg').textContent = data.message || 'İşlem tamamlandı, şimdi Giriş Yap deneyin.';
      return;
    }
    const info = data.user?.email || el('email').value;
    setAuthState(token, info);
  } catch (e) {
    el('authMsg').textContent = e.message;
    el('authMsg').classList.add('err');
  }
}

async function loadInternships() {
  const select = el('internshipSelect');
  if (!select) return;
  try {
    const res = await fetch(API + '/internships', {
      headers: { Authorization: 'Bearer ' + getToken() }
    });
    const data = await res.json().catch(() => ({}));
    const list = Array.isArray(data) ? data : (data.data || data.internships || []);
    select.innerHTML = list.map(i =>
      `<option value="${i.id}">#${i.id} — ${i.company_name ? i.company_name + ' / ' : ''}${i.title}</option>`
    ).join('') || '<option value="">İlan bulunamadı</option>';
  } catch {
    // Sessiz geç; ID kutusu varsa manuel giriş çalışmaya devam eder
  }
}

async function loadApplications() {
  el('appMsg').textContent = '';
  el('appMsg').classList.remove('err');
  try {
    const res = await fetch(API + '/applications/me', {
      headers: { Authorization: 'Bearer ' + getToken() }
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) return setAuthState(null);
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    const rows = Array.isArray(data) ? data : (data.data || data.applications || []);
    el('appsBody').innerHTML = rows.map(r => `
      <tr>
        <td>${r.id ?? ''}</td>
        <td>${r.company_name ?? ''}</td>
        <td>${r.internship_title ?? r.internship_id ?? ''}</td>
        <td>${r.status ?? ''}</td>
        <td>${r.notes ?? ''}</td>
      </tr>
    `).join('') || '<tr><td colspan="5">Henüz başvuru yok.</td></tr>';
  } catch (e) {
    el('appMsg').textContent = e.message;
    el('appMsg').classList.add('err');
  }
}

el('loginBtn')?.addEventListener('click', () => authRequest('/auth/login', {
  email: el('email').value.trim(),
  password: el('password').value
}));

el('registerBtn')?.addEventListener('click', () => authRequest('/auth/register', {
  name: el('fullName').value.trim(),
  email: el('email').value.trim(),
  password: el('password').value
}));

el('logoutBtn')?.addEventListener('click', () => setAuthState(null));
el('refreshBtn')?.addEventListener('click', () => { loadInternships(); loadApplications(); });

el('addAppBtn')?.addEventListener('click', async () => {
  el('appMsg').textContent = '';
  el('appMsg').classList.remove('err');
  const rawId = el('internshipSelect')?.value || el('internshipId')?.value;
  const internshipId = Number(rawId);
  if (!internshipId || internshipId < 1) {
    el('appMsg').textContent = 'Geçerli bir ilan seçin.';
    el('appMsg').classList.add('err');
    return;
  }
  try {
    const res = await fetch(API + '/applications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + getToken()
      },
      body: JSON.stringify({
        internship_id: internshipId,
        notes: el('notes').value.trim() || undefined
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || data.error || `HTTP ${res.status}`);
    el('notes').value = '';
    el('appMsg').textContent = 'Başvuru eklendi.';
    loadApplications();
  } catch (e) {
    el('appMsg').textContent = e.message;
    el('appMsg').classList.add('err');
  }
});

if (getToken()) setAuthState(getToken(), 'Kayıtlı oturum');
