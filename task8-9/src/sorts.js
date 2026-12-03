// Чтобы добавить сортировку, допиши сюда одну строку
export const SORTS = {
  new: { label: 'Сначала новые', compare: (a, b) => b.createdAt - a.createdAt },
  old: { label: 'Сначала старые', compare: (a, b) => a.createdAt - b.createdAt },
  az: { label: 'По алфавиту А→Я', compare: (a, b) => a.text.localeCompare(b.text, 'ru') },
  za: { label: 'По алфавиту Я→А', compare: (a, b) => b.text.localeCompare(a.text, 'ru') },
}