import { API_URL } from '../service/api';

// Debug function to check property statuses
export const debugPropertyStatuses = async () => {
  try {
    const response = await fetch(`${API_URL}/properties/debug-statuses`);
    const data = await response.json();
    console.log('Property Status Debug Info:', data);
    return data;
  } catch (error) {
    console.error('Error fetching property debug info:', error);
    return null;
  }
};

// Debug function to test verified properties specifically
export const debugVerifiedProperties = async () => {
  try {
    const response = await fetch(`${API_URL}/properties?status=verified&limit=10`);
    const data = await response.json();
    console.log('Verified Properties Test:', data);
    return data;
  } catch (error) {
    console.error('Error fetching verified properties:', error);
    return null;
  }
};

// Debug function to test all properties
export const debugAllProperties = async () => {
  try {
    const response = await fetch(`${API_URL}/properties?limit=10`);
    const data = await response.json();
    console.log('All Properties Test:', data);
    return data;
  } catch (error) {
    console.error('Error fetching all properties:', error);
    return null;
  }
};
