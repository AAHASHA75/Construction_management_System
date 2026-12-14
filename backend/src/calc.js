export const UNITS = { full: 1, half: 0.5, extra: 1.5, absent: 0 };
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
export const round = n => Math.round(n * 100) / 100;
// Advances are recovered from earnings. balance = carried + earned - paid - advance
export function salary(attendance, money, carried = 0) {
  const units = sum(attendance, a => UNITS[a.type]);
  const earned = round(sum(attendance, a => UNITS[a.type] * a.wage));
  const paid = sum(money.filter(m => m.kind === 'salary'), m => m.amount);
  const advance = sum(money.filter(m => m.kind === 'advance'), m => m.amount);
  return { units, earned, paid, advance, carried, balance: round(carried + earned - paid - advance),
    food: attendance.filter(a => a.food).length, bike: attendance.filter(a => a.bike).length };
}
