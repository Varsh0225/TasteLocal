import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div>
        <h3>TasteLocal</h3>
        <p>Food tourism experiences shaped by local vendors, honest reviews, and thoughtful itineraries.</p>
      </div>
      <div>
        <h4>Explore</h4>
        <Link to="/explore">Food listings</Link>
        <Link to="/map">Map view</Link>
        <Link to="/about">About</Link>
      </div>
      <div>
        <h4>Support</h4>
        <Link to="/contact">Contact</Link>
        <a href="mailto:hello@tastelocal.test">hello@tastelocal.test</a>
        <span>Singapore</span>
      </div>
    </footer>
  );
}
