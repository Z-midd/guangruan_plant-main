export const format = {
  date: formatDate,
  datetime: formatDateTime,
};

export function formatDate(dateStr?: string) {
  if (!dateStr) return '-';
  return dateStr.split('T')[0];
}

export function formatDateTime(dateStr?: string) {
  if (!dateStr) return '-';
  return dateStr.replace('T', ' ').substring(0, 19);
}

export function today() {
  const lang = localStorage.getItem('i18n_lang') || 'zh-CN';
  const locale = lang === 'zh-CN' ? 'zh-CN' : 'en-US';
  return new Date().toLocaleDateString(locale, {
    year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
  });
}
