export const formatCurrency = (value) => {
  if (value === null || value === undefined) return '$0.00';
  const num = Number(value);
  if (isNaN(num)) return '$0.00';
  
  const absNum = Math.abs(num);
  const sign = num < 0 ? '-' : '';

  if (absNum >= 1.0e+9) {
    return `${sign}$${(absNum / 1.0e+9).toFixed(2)}B`;
  }
  if (absNum >= 1.0e+6) {
    return `${sign}$${(absNum / 1.0e+6).toFixed(2)}M`;
  }
  if (absNum >= 1.0e+3) {
    return `${sign}$${(absNum / 1.0e+3).toFixed(2)}K`;
  }
  
  return `${sign}$${absNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const formatNumber = (value) => {
  if (value === null || value === undefined) return '0';
  const num = Number(value);
  if (isNaN(num)) return '0';
  
  const absNum = Math.abs(num);
  const sign = num < 0 ? '-' : '';

  if (absNum >= 1.0e+9) return `${sign}${(absNum / 1.0e+9).toFixed(1)}B`;
  if (absNum >= 1.0e+6) return `${sign}${(absNum / 1.0e+6).toFixed(1)}M`;
  if (absNum >= 1.0e+3) return `${sign}${(absNum / 1.0e+3).toFixed(1)}K`;
  return num.toLocaleString();
};
