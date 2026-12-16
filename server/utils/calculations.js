/**
 * Compute payroll totals from line items.
 * gross = base + allowances + bonuses
 * net   = gross - deductions
 */
export const computePayroll = ({ baseSalary = 0, allowances = [], bonuses = [], deductions = [] }) => {
  const sum = (items) => (items || []).reduce((acc, item) => acc + (Number(item.amount) || 0), 0);

  const grossPay = Number(baseSalary) + sum(allowances) + sum(bonuses);
  const totalDeductions = sum(deductions);
  const netPay = grossPay - totalDeductions;

  return { grossPay, totalDeductions, netPay };
};

/** Format a date to yyyy-mm-dd (local) for day-level comparisons */
export const toDayString = (date) => {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/** Count inclusive days between two dates */
export const countDays = (fromDate, toDate) => {
  const from = new Date(fromDate);
  const to = new Date(toDate);
  from.setHours(0, 0, 0, 0);
  to.setHours(0, 0, 0, 0);
  const diff = Math.round((to - from) / (1000 * 60 * 60 * 24)) + 1;
  return diff;
};
