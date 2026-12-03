import { useState, useEffect, useCallback, useMemo } from 'react'
import TodoForm from './components/TodoForm'
import TodoList from './components/TodoList'
import Filters from './components/Filters'
import SortSelect from './components/SortSelect'
import Stats from './components/Stats'
import { FILTERS } from './filters'
import { SORTS } from './sorts'
import './App.css'

const STORAGE_KEY = 'todos'

function App() {
  const [todos, setTodos] = useState([])
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('new')
  const [loaded, setLoaded] = useState(false)

  // Загрузка из localStorage один раз при запуске
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      setTodos(JSON.parse(saved))
    }
    setLoaded(true)
  }, [])

  // Сохранение при каждом изменении списка
  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    }
  }, [todos, loaded])

  // Функции мемоизированы и используют prev, поэтому не зависят от todos
  const addTodo = useCallback((text, done) => {
    const now = Date.now()
    setTodos((prev) => [...prev, { id: now, text, done, createdAt: now }])
  }, [])

  const toggleTodo = useCallback((id) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    )
  }, [])

  const deleteTodo = useCallback((id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }, [])

  // Копия массива, исходный не меняется
  const visible = useMemo(
    () => [...todos].sort(SORTS[sort].compare).filter(FILTERS[filter].predicate),
    [todos, filter, sort]
  )

  const doneCount = useMemo(() => todos.filter((t) => t.done).length, [todos])

  return (
    <div className="app">
      <h1>Todo-list</h1>
      <TodoForm onAdd={addTodo} />
      <div className="controls">
        <Filters filter={filter} onChange={setFilter} />
        <SortSelect sort={sort} onChange={setSort} />
      </div>
      <TodoList items={visible} onToggle={toggleTodo} onDelete={deleteTodo} />
      <Stats total={todos.length} done={doneCount} />
    </div>
  )
}

export default App