export const API_URL = 'http://localhost:5000';

export const statusBadgeClasses = (status) => {
  switch (status) {
    case 'Healthy':
      return 'bg-green-100 text-green-800 border border-green-400';
    case 'Watch':
      return 'bg-yellow-100 text-yellow-800 border border-yellow-400';
    case 'Critical':
      return 'bg-red-100 text-red-800 border border-red-400';
    default:
      return 'bg-gray-100 text-gray-800 border border-gray-400';
  }
};
