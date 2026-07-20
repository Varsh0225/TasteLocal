export default function SearchFilters({ filters, categories, onChange, onSubmit }) {
  return (
    <form className="filters" onSubmit={onSubmit}>
      <label>
        <span>Search</span>
        <input
          value={filters.search}
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
          placeholder="Laksa, satay, cafe, Katong..."
        />
      </label>
      <label>
        <span>Category</span>
        <select value={filters.category} onChange={(event) => onChange({ ...filters, category: event.target.value })}>
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
      </label>
      <label>
        <span>Sort</span>
        <select value={filters.ordering} onChange={(event) => onChange({ ...filters, ordering: event.target.value })}>
          <option value="-rating_avg">Top rated</option>
          <option value="price">Lowest price</option>
          <option value="-created_at">Newest</option>
        </select>
      </label>
      <label>
        <span>Cuisine</span>
        <select value={filters.Cuisine} onChange={(event) => onChange({ ...filters, Cuisine: event.target.Cuisine })}>
          <option value="-rating_avg">South Indian</option>
          <option value="price">Malay-Indonesian</option>
          <option value="-created_at">Singaporean Chinese Cuisine</option>
          <option value="-created_at">Indian Muslim (Mamak) Cuisine</option>
          <option value="-created_at">Dessert Cuisine</option>
        </select>
      </label>

      <button className="btn btn-primary" type="submit">Search</button>
    </form>
  );
}
