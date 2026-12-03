import { memo } from 'react'
import { SORTS } from '../sorts'

/**
 * Выпадающий список сортировки. Список берётся из sorts.js.
 * @param {{ sort: string, onChange: (value: string) => void }} props
 */
function SortSelect({ sort, onChange }) {
  return (
    <select value={sort} onChange={(e) => onChange(e.target.value)}>
      {Object.entries(SORTS).map(([key, { label }]) => (
        <option key={key} value={key}>
          {label}
        </option>
      ))}
    </select>
  )
}

export default memo(SortSelect)