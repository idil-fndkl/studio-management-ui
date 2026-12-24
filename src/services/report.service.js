// Tahsilat raporu isteklerini tanımlar. Toplamlar API'de gerçek kayıtlardan hesaplanır.
import { request } from '../api.js';

// date: rapor alınacak gün (yyyy-MM-dd). Haftalık ve aylık aralık bu güne göre bulunur.
export function getCollectionSummary(date, options) {
  const suffix = date ? `?date=${date}` : '';
  return request(`/api/reports/getCollectionSummary${suffix}`, options);
}

export function getMonthlyCollections({ date, months = 6 } = {}, options) {
  const query = new URLSearchParams({ months: String(months) });
  if (date) query.set('date', date);
  return request(`/api/reports/getMonthlyCollections?${query}`, options);
}

export function getPendingDues(options) {
  return request('/api/reports/getPendingDues', options);
}
