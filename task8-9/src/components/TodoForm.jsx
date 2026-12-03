import { useState, memo } from 'react'

/**
 * Поле ввода, выбор типа задачи и кнопка добавления.
 * @param {{ onAdd: (text: string, done: boolean) => void }} props
 */
function TodoForm({ onAdd }) {
  const [text, setText] = useState('')
  const [status, setStatus] = useState('active')

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = text.trim()
    if (trimmed === '') return
    onAdd(trimmed, status === 'done')
    setText('')
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Новая задача..."
      />
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="active">Невыполненная</option>
        <option value="done">Выполненная</option>
      </select>
      <button type="submit">Добавить</button>
    </form>
  )
}

export default memo(TodoForm)