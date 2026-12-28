function createUserDialog(api, getState, onSaved) {
 const el = id => document.getElementById(id);
 const dialog = el('user-dialog');
 let user = null, saving = false, generation = 0;
 const dirty = () => user && (el('user-locked').value !== user.Locked || el('user-password').value.length > 0);
 function render() {
  const busy = saving || getState().busy;
  el('user-save').disabled = busy || !dirty();
  el('user-save').textContent = saving ? 'Salvando…' : 'Salvar alterações';
  el('user-locked').disabled = busy;
  el('user-password').disabled = busy;
 }
 function open(value) {
  if (getState().busy) return;
  user = {...value}; generation++;
  for (const [id, value] of Object.entries({'user-code':user.UserCode,'user-name':user.UserName,'user-email':user.eMail,'user-key':user.InternalKey,'user-super':user.Superuser === 'tYES' ? 'Sim' : 'Não','user-locked':user.Locked})) el(id).value = value;
  el('user-password').value = ''; el('user-message').textContent = '';
  render(); dialog.showModal(); el('user-locked').focus();
 }
 function close() { dialog.close(); }
 el('user-close').onclick = close;
 dialog.addEventListener('click', event => {
  const r = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) close();
 });
 dialog.addEventListener('close', () => {
  const key = user?.InternalKey; generation++; user = null;
  el('user-password').value = ''; el('user-message').textContent = '';
  render();
  document.querySelector('[data-user-key="'+key+'"]')?.focus();
 });
 el('user-locked').onchange = render; el('user-password').oninput = render;
 el('user-form').onsubmit = async event => {
  event.preventDefault(); if (!dirty() || saving || getState().busy) return;
  const token = generation;
  const input = {key:user.InternalKey, expectedLocked:user.Locked, locked:el('user-locked').value, password:el('user-password').value};
  el('user-password').value = ''; saving = true; render();
  el('user-message').textContent = 'Aguarde a confirmação e o retorno do SAP…';
  try {
   const result = await api.updateUser(input);
   await onSaved();
   if (generation !== token || !dialog.open) return;
   if (result?.ok && result.applied) { close(); return; }
   if (result?.applied) {
    user.Locked = input.locked; el('user-locked').value = input.locked;
    el('user-message').textContent = result.error || 'Usuário atualizado com sucesso.';
   } else el('user-message').textContent = result?.error || (result?.canceled ? 'Alteração cancelada.' : 'Não foi possível atualizar o usuário.');
  } catch { if (generation === token) el('user-message').textContent = 'Não foi possível confirmar a atualização. Confira o SAP antes de reenviar.'; }
  finally { input.password = ''; saving = false; render(); }
 };
 return {open,render};
}
