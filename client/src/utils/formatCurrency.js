/**
 * Formats integer paise into a clean Indian Rupee currency string.
 * e.g. 14900 -> "₹149"
 * e.g. 14950 -> "₹149.50"
 */
export const formatCurrency = (paise = 0) => {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: rupees % 1 === 0 ? 0 : 2,
    minimumFractionDigits: rupees % 1 === 0 ? 0 : 2,
  }).format(rupees);
};

export const paiseToRupees = (paise = 0) => {
  return Math.round(paise / 100);
};

export const rupeesToPaise = (rupees = 0) => {
  return Math.round(rupees * 100);
};

