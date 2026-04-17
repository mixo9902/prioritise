export const calculateKanoCategory = (functional, dysfunctional) => {
  const matrix = {
    1: { 1: 'Reverse', 2: 'Delighter', 3: 'Delighter', 4: 'Delighter', 5: 'Performance' },
    2: { 1: 'Reverse', 2: 'Indifferent', 3: 'Indifferent', 4: 'Indifferent', 5: 'Must-be' },
    3: { 1: 'Reverse', 2: 'Indifferent', 3: 'Indifferent', 4: 'Indifferent', 5: 'Must-be' },
    4: { 1: 'Reverse', 2: 'Indifferent', 3: 'Indifferent', 4: 'Indifferent', 5: 'Must-be' },
    5: { 1: 'Reverse', 2: 'Reverse', 3: 'Reverse', 4: 'Reverse', 5: 'Indifferent' },
  };

  return matrix[functional]?.[dysfunctional] || 'Indifferent';
};