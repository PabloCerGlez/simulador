// Bank brand colors
export const getBankColor = (bankName: string): string => {
  const bank = bankName.toLowerCase();

  if (bank.includes('bbva')) return '#072146';
  if (bank.includes('santander')) return '#EC0000';
  if (bank.includes('banamex') || bank.includes('citibanamex')) return '#0146A6';
  if (bank.includes('banorte')) return '#D71F27';
  if (bank.includes('hsbc')) return '#DB0011';
  if (bank.includes('scotiabank')) return '#EC1C24';
  if (bank.includes('inbursa')) return '#00923F';
  if (bank.includes('bajio') || bank.includes('bajío')) return '#004A98';
  if (bank.includes('afirme')) return '#EE7F00';
  if (bank.includes('banregio')) return '#00A9E0';
  if (bank.includes('mifel')) return '#003DA5';
  if (bank.includes('invex')) return '#005EB8';
  if (bank.includes('infonavit')) return '#84BD00';
  if (bank.includes('fovissste')) return '#8B4513';

  // Default color
  return '#442cd4';
};
