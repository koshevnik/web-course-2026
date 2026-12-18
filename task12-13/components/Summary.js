/** Сводка считается на клиенте по уже загруженному списку. */
export default function Summary({ transactions }) {
  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const balance = income - expense;

  return (
    <div className="summary">
      <div className="card income">Доходы<strong>{income.toFixed(2)}</strong></div>
      <div className="card expense">Расходы<strong>{expense.toFixed(2)}</strong></div>
      <div className="card">Баланс<strong>{balance.toFixed(2)}</strong></div>
    </div>
  );
}
