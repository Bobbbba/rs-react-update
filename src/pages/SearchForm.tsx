import type { FormEvent } from 'react';

interface SearchFormProps {
  search: string;
  onSubmit: (value: string) => void;
}

export function SearchForm({ search, onSubmit }: SearchFormProps) {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get('search') ?? '').trim();
    onSubmit(value);
  };

  return (
    <search>
      <form onSubmit={handleSubmit}>
        <label htmlFor="character-search" className="visually-hidden">
          Search characters
        </label>
        <input
          key={search}
          id="character-search"
          name="search"
          className="catalog-search__input"
          defaultValue={search}
          placeholder="Search characters..."
          aria-label="Search characters"
        />
        <button type="submit" className="catalog-search__button">
          Search
        </button>
      </form>
    </search>
  );
}
