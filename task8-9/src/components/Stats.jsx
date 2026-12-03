import { memo } from 'react'

/**
 * Счётчики задач.
 * @param {{ total: number, done: number }} props
 */
function Stats({ total, done }) {
  return (
    <p className="stats">
      Всего: {total} | Выполнено: {done} | Осталось: {total - done}
    </p>
  )
}

export default memo(Stats)