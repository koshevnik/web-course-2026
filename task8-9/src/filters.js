// Чтобы добавить фильтр, допиши сюда одну строку
export const FILTERS = {
  all: { label: 'Все', predicate: () => true },
  active: { label: 'Активные', predicate: (t) => !t.done },
  done: { label: 'Завершённые', predicate: (t) => t.done },
}