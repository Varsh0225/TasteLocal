# TasteLocal – Local Food Tourism & Travel Booking Platform

TasteLocal is a full-stack travel platform for discovering local food, planning trips, and booking travel experiences in one place.

## Project Overview

TasteLocal helps tourists discover local food experiences, save favourites, create itineraries, and manage restaurant, hotel, and flight bookings. Tourists can make payments, view booking history, find places on maps, and leave ratings and reviews.

Vendors use TasteLocal to manage their business profile, food listings, and customer bookings. Administrators use the platform to manage users, vendors, listings, bookings, payments, and reports.

## Technologies Used

### Frontend

- React.js
- Vite
- React Router DOM
- Axios
- CSS
- Framer Motion

### Backend

- Python
- Django
- Django REST Framework
- JWT Authentication with Simple JWT
- Django CORS Headers

### Database

- MySQL

### External Integrations

- Razorpay
- Google Maps API
- HubSpot CRM

## Requirements

Install the following before running the project:

- Python 3.x
- Node.js (LTS version recommended)
- npm
- MySQL Server 8 or compatible version
- Git

## Installation Steps

### 1. Clone the repository

```bash
git clone https://github.com/Varsh0225/TasteLocal.git
cd TasteLocal
```

### 2. Backend setup

Open a terminal in the project folder.

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment.

**Windows PowerShell**

```powershell
.\.venv\Scripts\Activate.ps1
```

**macOS/Linux**

```bash
source .venv/bin/activate
```

Install Python packages:

```bash
pip install -r requirements.txt
```

Configure the existing `.env` file with your local settings. Create the MySQL database before running migrations.

```bash
python manage.py migrate
python manage.py runserver
```

Optional sample data commands:

```bash
python manage.py seed_tastelocal
python manage.py seed_flights
```

### 3. Frontend setup

Open a second terminal.

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Keep secrets in the existing `.env` file. Do not commit real credentials to GitHub.

Example backend variables:

```env
DJANGO_SECRET_KEY=replace-with-a-long-random-secret
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

MYSQL_DATABASE=tastelocal
MYSQL_USER=root
MYSQL_PASSWORD=your_mysql_password
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306

JWT_ACCESS_MINUTES=30
JWT_REFRESH_DAYS=7

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
HUBSPOT_ACCESS_TOKEN=your_hubspot_access_token
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
GOOGLE_OAUTH_CLIENT_ID=your_google_oauth_client_id
```

Example frontend variables:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
VITE_API_TIMEOUT_MS=30000
VITE_GOOGLE_MAPS_API_KEY=your_browser_restricted_maps_key
```

## Main Features

### Tourist features

- Register, log in, and log out securely
- Explore local food experiences
- Search and filter listings
- Save favourite food listings
- View listing locations using Google Maps
- Book food experiences
- Browse and select hotels and rooms
- Browse and select flights
- Create and save a trip itinerary
- Review checkout details and pay
- View booking and payment history
- Submit reviews and star ratings
- Receive toast notifications for important actions

### Vendor features

- Register as a vendor
- Manage a vendor profile
- Create, edit, and delete food listings
- View and manage relevant booking requests
- View customer reviews

### Admin features

- View the platform dashboard
- Manage users and vendors
- Review listings
- Approve or reject pending bookings
- View payments
- View reporting metrics
- Monitor platform activity

## Running the Project

Start the backend from the `backend` folder:

```bash
python manage.py runserver
```

Start the frontend from the `frontend` folder:

```bash
npm run dev
```

Default local URLs:

- Frontend: `http://127.0.0.1:5174`
- Backend API: `http://127.0.0.1:8000/api`
- Django Admin: `http://127.0.0.1:8000/admin`

> The Vite port can change if the default port is already in use. Check the terminal output after starting the frontend.

## Running Tests

Run backend tests from the `backend` folder:

```bash
python manage.py test
python manage.py check
```

Backend tests cover important areas such as authentication, permissions, food listings, bookings, and ratings.

MySQL is the primary development database. SQLite may be used only as a temporary test database when separately configured; it should not replace MySQL for normal development or deployment.

Run frontend tests and a production build from the `frontend` folder:

```bash
npm test
npm run build
```

## Simple Project Structure

```text
backend/
├── config/                 # Django settings and URL configuration
├── users/                  # Authentication, roles, user profiles
├── vendors/                # Vendor profiles
├── listings/               # Food categories and food listings
├── hotels/                 # Hotels, rooms, and room bookings
├── flights/                # Flights and flight bookings
├── attractions/            # Attractions and attraction bookings
├── itinerary/              # Trip planning and saved itineraries
├── bookings/               # Food experience bookings
├── payments/               # Payment records and history
├── favorites/              # Saved food listings
├── reviews/                # Ratings and customer reviews
├── integrations/           # Maps, AI, and CRM integrations
└── manage.py

frontend/
├── src/
│   ├── pages/              # Application screens
│   ├── components/         # Reusable UI components
│   ├── services/           # API service functions
│   ├── context/            # Shared React state
│   ├── utils/              # Shared helpers
│   └── css/                # Design-system styles
├── package.json
└── vite.config.js
```

## Troubleshooting

### Database connection error

Check that MySQL is running and that the `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_HOST`, and `MYSQL_PORT` values in `.env` are correct.

### Missing environment variable

Check the existing `.env` file for spelling mistakes, then restart the Django or Vite server after making changes.

### Migration error

Run:

```bash
python manage.py makemigrations
python manage.py migrate
```

Before resetting or deleting database tables, back up important data.

### JWT authentication error

Log out and log in again. Confirm that the frontend API URL includes `/api` and that the account has the correct role: `TOURIST`, `VENDOR`, or `ADMIN`.

### npm dependency issue

From the `frontend` folder, reinstall packages:

```bash
npm install
```

### Frontend cannot reach the API

Confirm that Django is running on port `8000`, `VITE_API_BASE_URL` is correct, and the frontend origin is included in `CORS_ALLOWED_ORIGINS`.

### CORS error

Add the exact frontend address, for example `http://127.0.0.1:5174`, to `CORS_ALLOWED_ORIGINS` and restart the backend.

## Contribution Guidelines

1. Fork the repository.
2. Create a branch for your change.

   ```bash
   git checkout -b feature/your-feature-name
   ```

3. Make and test your changes.
4. Commit your work.

   ```bash
   git add .
   git commit -m "Add your feature description"
   ```

5. Push the branch.

   ```bash
   git push origin feature/your-feature-name
   ```

6. Open a Pull Request with a clear description of the change.

## Author

**Varshini Palanivel**

- GitHub: <https://github.com/Varsh0225>
- LinkedIn: <https://www.linkedin.com/in/varshini0225/>

## License

This project is licensed under the MIT License. You may use, copy, modify, and distribute the project under the terms of the MIT License. See the `LICENSE` file for details.
