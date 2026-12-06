const pendingInputs = new Map();

export function awaitInput(key, handler, timeoutMs = 60000) {
  clearPendingInput(key);
  const timeout = setTimeout(() => {
    pendingInputs.delete(key);
  }, timeoutMs);
  pendingInputs.set(key, { handler, timeout });
}

export function clearPendingInput(key) {
  const existing = pendingInputs.get(key);
  if (existing) clearTimeout(existing.timeout);
  pendingInputs.delete(key);
}

export function hasPendingInput(key) {
  return pendingInputs.has(key);
}

export async function tryHandleInput(key, sock, msg, body, from, sender) {
  const entry = pendingInputs.get(key);
  if (!entry) return false;

  clearPendingInput(key);

  try {
    await entry.handler(sock, msg, body, from, sender);
  } catch (err) {
    console.error('❌ Error manejando input pendiente:', err);
  }

  return true;
}