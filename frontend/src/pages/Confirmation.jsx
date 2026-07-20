import React from "react";
import { Link } from "react-router-dom";
import "./Confirmation.css";

function Confirmation() {
  return (
    <div className="confirmation-page">

      <div className="confirmation-card">

        <div className="success-icon">
          ✓
        </div>

        <h1>
          Booking Confirmed!
        </h1>

        <p className="message">
          Thank you for choosing <strong>TasteLocal</strong>.
          Your table reservation has been successfully confirmed.
        </p>

        <div className="booking-info">

          <div>
            <span>🍽</span>
            <p>
              Authentic Local Food Experience
            </p>
          </div>

          <div>
            <span>📅</span>
            <p>
              Your selected date & time is reserved
            </p>
          </div>

          <div>
            <span>📍</span>
            <p>
              Enjoy Singapore's best culinary destinations
            </p>
          </div>

        </div>

        <p className="thank-text">
          We can't wait to welcome you and create an unforgettable food journey.
        </p>


        <div className="buttons">

          <Link to="/" className="home-btn">
            Back to Home
          </Link>

          <Link to="/explore" className="explore-btn">
            Explore More Food
          </Link>

        </div>

      </div>

    </div>
  );
}

export default Confirmation;