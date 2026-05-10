export function formatDate(dateStr?: string) {
  if (!dateStr) return '-';
  return dateStr.split('T')[0];
}

export function formatDateTime(dateStr?: string) {
  if (!dateStr) return '-';
  return dateStr.replace('T', ' ').substring(0, 19);
}

export function today() {
  return new Date().toLocaleDateString('zh-CN', {
    year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
  });
}
