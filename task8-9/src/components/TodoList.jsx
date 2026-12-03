import TodoItem from './TodoItem'

/**
 * Список задач.
 * @param {{
 *   items: Array<{id: number, text: string, done: boolean}>,
 *   onToggle: (id: number) => void,
 *   onDelete: (id: number) => void
 * }} props
 */
function TodoList({ items, onToggle, onDelete }) {
  if (items.length === 0) {
    return <p className="empty">Задач нет</p>
  }

  return (
    <ul className="todo-list">
      {items.map((item) => (
        <TodoItem
          key={item.id}
          todo={item}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}

export default TodoList