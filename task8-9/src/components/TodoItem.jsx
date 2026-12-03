import { memo } from 'react'

/**
 * Одна задача. Своего состояния нет, всё приходит через props.
 * @param {{
 *   todo: {id: number, text: string, done: boolean},
 *   onToggle: (id: number) => void,
 *   onDelete: (id: number) => void
 * }} props
 */
function TodoItem({ todo, onToggle, onDelete }) {
  console.log('render item', todo.id) // временно, для проверки, потом удали

  return (
    <li className={todo.done ? 'todo-item done' : 'todo-item'}>
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo.id)}
      />
      <span>{todo.text}</span>
      <button onClick={() => onDelete(todo.id)}>Удалить</button>
    </li>
  )
}

export default memo(TodoItem)