## Java REST Client (Runnable)

This is a minimal, runnable Java 11 REST client that demonstrates simple GET and POST requests using Java's built-in `HttpClient` and Jackson for JSON.

### Prerequisites
- Java 11 or newer (`java -version`)
- Maven (`mvn -v`)

### Configure
Default base URL is set in `src/main/resources/application.properties` as `https://jsonplaceholder.typicode.com`.

You can override it via environment variable before running:

```powershell
$env:BASE_URL = "https://jsonplaceholder.typicode.com"
```

### Build

```powershell
mvn -q -DskipTests package
```

This produces a fat JAR at `target/java-rest-client-0.1.0-shaded.jar`.

### Run

```powershell
java -jar target/java-rest-client-0.1.0-shaded.jar
```

Expected output will show a GET of `/posts/1` (title) and a POST to `/posts` (created id from the JSONPlaceholder test API).

### Notes
- To use a different API, set `BASE_URL` and adjust the sample paths in `com.example.client.App`.

## Frontend (Static 4-Page Site)

Location: `public/`

Pages:
- `index.html` (Home, demo buttons for GET/POST)
- `about.html`
- `services.html`
- `contact.html`

Assets:
- `assets/css/styles.css`
- `assets/js/main.js`

Open `public/index.html` directly in your browser, or use the Node server below (recommended).

## Node.js API Server (Express + MongoDB)

### Setup
```powershell
# From project root
npm install
Copy-Item env.example .env -Force
# Edit .env and set MONGODB_URI if you have MongoDB (local or Atlas)
```

### Run (development)
```powershell
npm run dev
# Server: http://localhost:3000
# Frontend served from /public automatically
```

### Run (production)
```powershell
npm run build # (not required for static site)
npm start
```

### API endpoints
- `GET /api/health` – server status
- `GET /api/posts/1` – sample proxy to JSONPlaceholder
- `POST /api/posts` – sample create proxy
- `POST /api/messages` – save contact messages to MongoDB (requires MONGODB_URI)



# Java REST Client Integration

This scaffold provides a small Node.js + Express application that integrates with a Java REST API (via a proxy endpoint) and stores items in MongoDB. The frontend is a static HTML/CSS/JS single page in `public`.

Files created:
- `server.js` — Express server, static files, DB connect
- `routes/api.js` — CRUD for `Item` and `/api/proxy` to forward requests to Java API
- `models/Item.js` — Mongoose model
- `public/*` — static UI (index.html, style.css, app.js)
- `.env.example` — environment variables

Getting started (Windows PowerShell):

1. Install dependencies

```powershell
cd "c:\Users\moham\OneDrive\Desktop\java-rest-client"
npm install
```

2. Copy and edit env file

```powershell
Copy-Item .env.example .env
# then edit .env to set your MONGO_URI and JAVA_API_URL
notepad .env
```

3. Start MongoDB (if running locally) and run the server

```powershell
# start MongoDB depending on your setup (e.g., run as a service or start mongod)
npm run dev  # or npm start
```

4. Open http://localhost:3000 in your browser.

Notes:
- The proxy endpoint expects a query param `path`. Example: `/api/proxy?path=users/1` will forward to `${JAVA_API_URL}/users/1`.
- If you want full path forwarding or a different proxy behavior, update `routes/api.js`.

Next steps (optional):
- Add authentication to the proxy and frontend.
- Add CORS or rate-limiting rules between services.
