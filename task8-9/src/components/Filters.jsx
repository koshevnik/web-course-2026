import { memo } from 'react'
import { FILTERS } from '../filters'

/**
 * Кнопки фильтра. Список берётся из filters.js.
 * @param {{ filter: string, onChange: (value: string) => void }} props
 */
function Filters({ filter, onChange }) {
  return (
    <div className="filters">
      {Object.entries(FILTERS).map(([key, { label }]) => (
        <button
          key={key}
          className={filter === key ? 'active' : ''}
          onClick={() => onChange(key)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export default memo(Filters)