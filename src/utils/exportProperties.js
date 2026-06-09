import { API_URL } from '../service/api';

/**
 * Download properties CSV from admin API (respects current list filters).
 * @param {{ status: string, search?: string, propertyType?: string, city?: string, label?: string }} options
 */
export async function exportPropertiesCsv({ status, search, propertyType, city, label = 'properties' }) {
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (search) params.append('search', search);
  if (propertyType) params.append('propertyType', propertyType);
  if (city) params.append('city', city);

  const token = localStorage.getItem('adminToken');
  const response = await fetch(`${API_URL}/properties/export?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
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
