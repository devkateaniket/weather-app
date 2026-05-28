Aura Weather

Full-stack weather dashboard with a React + Vite frontend and a Flask + Firebase backend.

This documentation covers:
- Frontend pages and routes
- Frontend hooks and API/helper modules
- Backend API endpoints with paths and sample responses
- Tech stack and architecture
- How external weather data is integrated

## 1. Project Overview

Aura Weather provides:
- Live weather dashboard for a selected city or GPS coordinates
- Multi-city sidebar tracking
- Hourly and multi-day forecast views
- Weather alert display
- Air quality insights (US EPA AQI category + message)
- City-to-city weather comparison
- Calendar view for forecast and historical weather (when available by plan)
- Firebase-authenticated user profile with saved locations/preferences

The frontend directly consumes an external weather provider for weather data and consumes this backend for authenticated user profile storage.

## 2. Tech Stack

### Frontend
- React 18 + TypeScript
- Vite 5
- React Router (client-side routes)
- TanStack Query (data fetching/cache)
- Tailwind CSS + shadcn/ui components
- Firebase Web SDK (Authentication)
- Leaflet + react-leaflet (map rendering)
- date-fns (date/calendar logic)
- Sonner + shadcn toast (notifications)

### Backend
- Python + Flask
- Flask-CORS
- Firebase Admin SDK
- Cloud Firestore (user profile persistence)
- python-dotenv for environment management

### Testing / Tooling
- Vitest + Testing Library
- Playwright (config present)
- ESLint

### External Weather API
Weather data comes from WeatherAPI (https://www.weatherapi.com/) using these endpoints in frontend code:
- forecast endpoint: current conditions + forecast + alerts + AQI
- search endpoint: city autocomplete
- history endpoint: past day weather (plan-dependent)

In code, this integration is implemented in src/lib/weatherApi.ts.

Important note:
- The WeatherAPI key is currently defined directly in frontend code as a constant. Because frontend bundles are public, this key is exposed to users. For production, move weather requests to the backend or use a proxy with server-side secret management.

## 3. High-Level Architecture

- Frontend route rendering and UI state are handled in App.tsx and page components.
- Weather data calls are made from frontend hooks/helpers to WeatherAPI.
- Firebase Auth runs in frontend (ID token issued to authenticated user).
- Backend validates Firebase ID token via Firebase Admin.
- Backend reads/writes user profile documents in Firestore collection users/{uid}.

Data flow for authenticated profile operations:
1. User signs in on frontend (Firebase Auth).
2. Frontend obtains ID token.
3. Frontend calls backend /api/user/profile with Authorization: Bearer <token>.
4. Backend verifies token, extracts uid/email, accesses Firestore doc.
5. Backend returns normalized profile JSON.

## 4. Frontend Documentation

### 4.1 Frontend Route Table

Defined in src/App.tsx:

- / -> Index page (main weather dashboard)
- /calendar -> WeatherCalendar page
- /compare -> CityCompare page
- /profile -> Profile page
- * -> NotFound fallback page

Shared app-level providers:
- QueryClientProvider for TanStack Query
- AuthProvider for Firebase auth state
- Tooltip provider + toast containers

### 4.2 Frontend Pages

#### 4.2.1 Index page (src/pages/Index.tsx)
Primary dashboard page.

Main responsibilities:
- Detect initial location via browser geolocation hook
- Resolve active city query and fetch weather
- Display:
	- current weather card
	- highlights
	- air quality card
	- hourly forecast
	- multi-day forecast
	- weather map
	- trend chart
	- weather alerts (if present)
- Manage unit toggle (C/F)
- Manage dark mode class on document
- Search cities via WeatherAPI search
- Maintain saved city list and sidebar weather snapshots
- Sync saved cities to backend profile for logged-in users

Key local state:
- unit: C or F
- isDark
- searchQuery / searchResults
- activeCity
- savedCities
- forecastDays (1/3/7)
- hourlyStep (1/3/6)

Data hooks used:
- useGeolocation(): initial location strategy
- useWeatherData(activeCity, forecastDays): main weather payload
- useMultiCityWeather(savedCities): sidebar location chips

Persistence helpers used:
- persistLastLocationQuery
- persistResolvedPlace
- read fallback/location parsing behavior from lastLocation helper

#### 4.2.2 CityCompare page (src/pages/CityCompare.tsx)
Side-by-side city comparison screen.

Capabilities:
- Compare two city queries (defaulting to last known location + Pune)
- Fetches one-day forecast for each city in parallel using useQueries
- Displays rows for:
	- condition
	- current temp
	- feels-like temp
	- daily high/low
	- humidity
	- wind
	- pressure
	- UV index
	- AQI metrics and health note

#### 4.2.3 WeatherCalendar page (src/pages/WeatherCalendar.tsx)
Calendar-based weather planner view.

Capabilities:
- Monthly calendar grid with weather cell summary
- Uses 14-day forecast data for upcoming days
- For past days in displayed month, attempts history calls per day
- Visual fallback if historical data unavailable
- Supports city query via URL param q and input form

Data strategy:
- Main forecast query via fetchForecast(query, 14)
- History queries via fetchHistoryDay(query, yyyy-mm-dd) for eligible past dates

#### 4.2.4 Profile page (src/pages/Profile.tsx)
Authenticated user profile and alert preference page.

Capabilities:
- Requires signed-in user for editable profile
- Loads profile from backend via useUserProfileQuery
- Updates profile fields using mutation to PUT /api/user/profile
- Editable fields:
	- username
	- locationCity
	- locationCountry
	- alertsEnabled
- Includes button for browser Notification permission request

Fallback behavior:
- If unauthenticated, page shows sign-in guidance and link back to dashboard.

#### 4.2.5 NotFound page (src/pages/NotFound.tsx)
- Catch-all 404 UI for unknown routes
- Logs attempted path to console

### 4.3 Frontend Hooks

#### useWeatherData(city, days) (src/hooks/useWeather.ts)
Wraps weather fetch and transforms API payload into UI-ready structure.

Returns query containing:
- raw weather payload
- current weather model
- forecast list model
- location summary model
- alerts list
- map location metadata

Key behavior:
- Query key includes city + days
- Enabled only when city is present
- 5-minute stale time
- Retries up to 2 times

#### useMultiCityWeather(cities) (src/hooks/useWeather.ts)
Parallel query list for sidebar city snapshots.

Key behavior:
- Dynamic useQueries list
- Each city fetches one-day weather
- Select transforms payload into compact SavedLocation shape

#### useGeolocation() (src/hooks/useGeolocation.ts)
Browser geolocation helper with fallback.

Returns:
- locationQuery (lat,lon or fallback city)
- isLocating
- isGpsLocation
- error
- requestLocation() to re-trigger detection

Behavior:
- Auto-runs on mount
- Falls back to Mumbai if geolocation fails or unavailable

#### useUserProfileQuery() (src/hooks/useUserProfileQuery.ts)
Authenticated query to backend profile endpoint.

Behavior:
- Gets Firebase ID token from current user
- Calls fetchUserProfile(token)
- Enabled only when user exists
- staleTime 30 seconds

### 4.4 Frontend API/Helper Modules

#### src/lib/weatherApi.ts
External weather provider integration + data transformation utilities.

Main exported operations:
- fetchForecast(query, days)
- fetchHistoryDay(query, dt)
- searchCities(query)
- transformCurrentWeather(data)
- transformForecast(data)
- transformHourly / transformHourlyFlexible
- transformToSavedLocation(data)
- query normalization helpers (resolveWeatherQuery, buildLocationQuery)

Remote endpoints called:
- /forecast.json with alerts=yes&aqi=yes
- /history.json
- /search.json

#### src/lib/api.ts
Frontend client for backend authenticated APIs.

Main functions:
- apiFetch(path, options) generic JSON wrapper
- fetchUserProfile(token)
- updateUserProfile(token, patch)

Configuration:
- Base URL from VITE_API_BASE_URL
- Authorization header injected when token provided

#### src/contexts/AuthContext.tsx
Firebase auth context provider and auth actions.

Exposes:
- user, loading, configured flags
- signIn(email, password)
- signUp(email, password, displayName)
- signOut()
- getIdToken()

#### src/lib/lastLocation.ts
LocalStorage-backed location state helpers.

Provides:
- detect lat/lon query format
- persist/read last query
- persist/read resolved city-country place
- parse location query into city/country

## 5. Backend Documentation

### 5.1 Backend App Structure

Entry points:
- backend/run.py: local development launcher
- backend/wsgi.py: WSGI production entrypoint

App factory:
- backend/app/__init__.py create_app()

Blueprint registration (backend/app/routes/__init__.py):
- /api (health)
- /api/auth (auth routes)
- /api/user (user routes)

Firebase initialization:
- backend/app/firebase_client.py init_firebase()
- Stores firestore client in app.extensions["firestore_db"]

CORS behavior:
- If CORS_ORIGINS is set: allow listed origins for /api/*
- Else: allow all origins for /api/*

### 5.2 Authentication and Authorization

Guard decorator:
- require_auth in backend/app/decorators.py

Mechanism:
- Reads Authorization header expecting Bearer token
- Verifies Firebase ID token via firebase_admin.auth.verify_id_token
- Populates Flask global g with uid/email/name

Auth error responses:
- 401 Missing or invalid Authorization header
- 401 Invalid or expired token
- 503 Firebase/firestore not initialized

### 5.3 Firestore Error Handling

Decorator:
- handle_firestore_errors in backend/app/utils/firestore_errors.py

Maps provider errors to API responses:
- 503 when Firestore API disabled/permission denied
- 502 on broader Google API errors

### 5.4 Backend API Endpoint Reference

Base URL examples:
- local backend: http://127.0.0.1:5000
- frontend proxy: /api from Vite dev server

#### 5.4.1 Health Check

Endpoint:
- GET /api/health

Auth required:
- No

Response example:

{
	"ok": true,
	"firebase": true
}

Meaning of firebase field:
- true: Firestore client initialized
- false: credentials missing/invalid or init failed

#### 5.4.2 Auth Identity

Endpoint:
- GET /api/auth/me

Auth required:
- Yes (Firebase ID token)

Headers:
- Authorization: Bearer <firebase_id_token>

Success response example:

{
	"uid": "u_12345",
	"email": "user@example.com",
	"name": "Sahil"
}

Error examples:

401 missing header:
{
	"error": "Missing or invalid Authorization header"
}

401 invalid token:
{
	"error": "Invalid or expired token"
}

#### 5.4.3 Get User Profile

Endpoint:
- GET /api/user/profile

Auth required:
- Yes

Headers:
- Authorization: Bearer <firebase_id_token>

Success response example:

{
	"savedCities": ["Mumbai, India", "Pune, India"],
	"username": "Sahil",
	"locationCity": "Mumbai",
	"locationCountry": "India",
	"alertsEnabled": true,
	"email": "user@example.com"
}

Normalization behavior:
- Missing fields are returned as empty strings/false/empty list
- email falls back to token email
- username can fall back to Firebase display name if document value missing

#### 5.4.4 Update User Profile

Endpoint:
- PUT /api/user/profile

Auth required:
- Yes

Headers:
- Authorization: Bearer <firebase_id_token>
- Content-Type: application/json

Accepted JSON fields:
- savedCities: string[]
- username: string
- locationCity: string
- locationCountry: string
- alertsEnabled: boolean

Request example (full update):

{
	"savedCities": ["Mumbai, India", "Delhi, India"],
	"username": "Sahil",
	"locationCity": "Mumbai",
	"locationCountry": "India",
	"alertsEnabled": true
}

Response example:

{
	"savedCities": ["Mumbai, India", "Delhi, India"],
	"username": "Sahil",
	"locationCity": "Mumbai",
	"locationCountry": "India",
	"alertsEnabled": true,
	"email": "user@example.com"
}

Validation error example:

400 invalid savedCities type:
{
	"error": "savedCities must be a list of strings"
}

Special behavior for first-time users:
- If no user doc exists and payload contains only savedCities, backend writes just savedCities + updatedAt to avoid overwriting profile fields with empty values.

### 5.5 Backend Environment Variables

From backend/.env.example:

- FLASK_DEBUG: 1 for debug mode
- PORT: backend HTTP port (default 5000)
- FIREBASE_CREDENTIALS: path to service account JSON
- CORS_ORIGINS: optional comma-separated allowlist

## 6. Setup and Run

### 6.1 Frontend

Install and run from project root:

1. npm install
2. npm run dev

Frontend expected environment variables (via Vite):
- VITE_API_BASE_URL (optional; if empty, same-origin/proxy strategy)
- VITE_FIREBASE_API_KEY
- VITE_FIREBASE_AUTH_DOMAIN
- VITE_FIREBASE_PROJECT_ID
- VITE_FIREBASE_STORAGE_BUCKET
- VITE_FIREBASE_MESSAGING_SENDER_ID
- VITE_FIREBASE_APP_ID

### 6.2 Backend

From backend folder:

1. python -m venv .venv
2. .venv\\Scripts\\activate (Windows)
3. pip install -r requirements.txt
4. copy .env.example to .env and adjust values
5. place valid Firebase service account JSON at configured path
6. python run.py

Backend will start on configured PORT (default 5000).

## 7. Frontend-Backend Contracts

Authenticated profile calls from frontend use src/lib/api.ts:
- GET /api/user/profile
- PUT /api/user/profile

Token source:
- Firebase ID token from signed-in user object

Common failure points:
- Backend not running
- Missing/invalid Firebase service account
- Firestore not enabled in project
- Token missing/expired

## 8. Current Limitations and Notes

- Weather API key is embedded client-side; production should move this server-side.
- Historical calendar data depends on WeatherAPI plan support.
- Alert notifications setting is stored in profile; actual push delivery pipeline is not implemented in backend routes yet.

## 9. Quick API Summary Table

Backend:
- GET /api/health -> service + firebase status
- GET /api/auth/me -> current authenticated user identity
- GET /api/user/profile -> normalized user profile
- PUT /api/user/profile -> update profile fields

Frontend routes:
- / -> dashboard
- /calendar -> weather calendar
- /compare -> compare cities
- /profile -> user profile
- * -> 404

---

If you want, this README can be extended with:
- sequence diagrams for auth/profile/weather flows
- curl command examples for each backend endpoint
- deployment sections (Vercel/Netlify for frontend, Render/Fly/Gunicorn for backend)

