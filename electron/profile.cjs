function profilePatch(input, users) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).some(k => !['key','expectedLocked','locked','password'].includes(k)) ||
      !Number.isSafeInteger(input.key) || !users.some(u => u.InternalKey === input.key) ||
      !['tYES','tNO'].includes(input.expectedLocked) || !['tYES','tNO'].includes(input.locked) ||
      typeof input.password !== 'string' || input.password.length > 1000) {
    throw new Error('Dados de atualização inválidos.');
  }
  const patch = {};
  if (input.locked !== input.expectedLocked) patch.Locked = input.locked;
  if (input.password.length) patch.UserPassword = input.password;
  if (!Object.keys(patch).length) throw new Error('Nenhuma alteração informada.');
  return patch;
}
module.exports = { profilePatch };
