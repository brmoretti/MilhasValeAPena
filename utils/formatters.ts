
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const formatNumber = (value: number): string => {
  return new Intl.NumberFormat('pt-BR').format(value);
};

export const parseLocaleNumber = (stringNumber: string): number => {
  const cleanString = stringNumber.replace(/[^\d,.-]/g, '').replace(',', '.');
  return parseFloat(cleanString) || 0;
};
