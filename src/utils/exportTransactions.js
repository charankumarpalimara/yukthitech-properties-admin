import { API_URL } from '../service/api';

/**
 * Download transactions CSV from admin API (respects current filters).
 */
export async function exportTransactionsCsv({ search, paymentStatus, period, startDate, endDate, label = 'transactions' }) {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (paymentStatus) params.append('paymentStatus', paymentStatus);
  if (period && period !== 'all' && period !== 'custom') params.append('period', period);
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);

  const token = localStorage.getItem('adminToken');
  const response = await fetch(`${API_URL}/transaction/export?${params.toString()}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok) throw new Error('Export failed');

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${label}_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}
