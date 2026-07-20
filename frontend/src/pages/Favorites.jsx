import { useEffect } from "react";
import ListingCard from "../components/ListingCard";
import { EmptyState, SkeletonGrid } from "../components/Skeleton";
import { useFavorites } from "../context/FavoritesContext";

export default function Favorites() {
  const { favorites, loading, loadFavorites, removeFavorite } = useFavorites();

  useEffect(() => {
    loadFavorites();
  }, []);

  return (
    <section className="page-shell">
      <p className="eyebrow">Favorites</p>
      <h1>Saved food experiences</h1>
      {loading ? <SkeletonGrid /> : favorites.length ? (
        <div className="grid cards-grid">
          {favorites.map((favorite) => (
            <ListingCard
              key={favorite.id}
              listing={favorite.listing}
              action={<button className="btn btn-light full" onClick={() => removeFavorite(favorite.id)}>Remove</button>}
            />
          ))}
        </div>
      ) : <EmptyState title="No favorites yet" message="Save listings from Explore to build your shortlist." />}
    </section>
  );
}
