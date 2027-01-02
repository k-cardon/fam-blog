// A plain form, so it opens the recipe list with the search already applied.
export function SearchForm() {
  return (
    <form action="/recipe-index" role="search" className="flex gap-2">
      <input
        type="search"
        name="q"
        aria-label="Search recipes"
        placeholder="Search recipes"
        className="field min-w-0"
      />
      <button type="submit" className="button">
        Search
      </button>
    </form>
  );
}
