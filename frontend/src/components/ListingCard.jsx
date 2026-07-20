import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { listingImage, money, PLACEHOLDER_FOOD_IMAGE } from "../utils/format";

export default function ListingCard({ listing, action }) {
  const rating = Math.max(0, Math.min(5, Math.round(Number(listing.rating_avg || 0))));
  return (
    <motion.article className="listing-card" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.38 }} whileHover={{ y: -5 }}>
      <Link to={`/food/${listing.id}`} className="listing-image-wrap">
        <img
          src={listingImage(listing)}
          alt={listing.title}
          className="listing-image"
          onError={(event) => {
            event.currentTarget.src = PLACEHOLDER_FOOD_IMAGE;
          }}
        />
      </Link>
      <div className="listing-body">
        <div className="listing-meta">
          <span>{listing.category?.name || "Food experience"}</span>
          <span className="rating-stars" aria-label={`${Number(listing.rating_avg || 0).toFixed(1)} out of 5 stars`}>
            <span aria-hidden="true">{"★".repeat(rating)}{"☆".repeat(5 - rating)}</span>
            <span className="rating-number">{Number(listing.rating_avg || 0).toFixed(1)}</span>
          </span>
        </div>
        <h3><Link to={`/food/${listing.id}`}>{listing.title}</Link></h3>
        <p>{listing.description}</p>
        <div className="listing-footer">
          <span className="price">{money(listing.price)}</span>
          <span>{listing.location}</span>
        </div>
        <Link className="card-details-link" to={`/food/${listing.id}`}>View details &amp; reviews <span aria-hidden="true">→</span></Link>
        {action}
      </div>
    </motion.article>
  );
}
