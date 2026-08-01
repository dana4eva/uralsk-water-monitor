export function getDeviceSessionId(): string {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem('device_session_id');
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('device_session_id', id); }
  return id;
}