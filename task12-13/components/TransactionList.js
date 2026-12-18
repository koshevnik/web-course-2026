import Link from 'next/link';

export default function TransactionList({ transactions, onDelete }) {
  if (transactions.length === 0) {
    return <p className="empty">Операций пока нет</p>;
  }

  return (
    <ul className="list">
      {transactions.map((t) => (
        <li key={t.id} className={`item ${t.type}`}>
          <div className="item-main">
            <Link href={`/transaction/${t.id}`}>{t.category_name}</Link>
            <small>{t.date}{t.comment ? ` · ${t.comment}` : ''}</small>
          </div>
          <span className="amount">
            {t.type === 'income' ? '+' : '−'}{t.amount.toFixed(2)}
          </span>
          <button type="button" onClick={() => onDelete(t.id)}>Удалить</button>
        </li>
      ))}
    </ul>
  );
}
