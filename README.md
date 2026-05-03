# Quotes Scraper Dashboard

Simple full-stack app that:
- Logs into `https://quotes.toscrape.com/login` with demo credentials (`admin` / `admin`)
- Scrapes quotes and authors from the selected page
- Displays data in a dashboard
- Supports refresh/re-fetch and page navigation
- Shows last updated timestamp on each fetch

## Project Structure

- `backend`: Express + Axios + Cheerio scraper API
- `frontend/nobu-scrape`: React + Vite dashboard UI

## Run the Project

### 1) Start backend API

```bash
cd backend
npm install
npm run dev
```

Backend runs on `http://localhost:4000`.

### 2) Start frontend dashboard

Open a second terminal:

```bash
cd frontend/nobu-scrape
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## API Endpoint

- `GET /api/quotes?page=1`

Example response:

```json
{
  "quotes": [
    { "text": "Quote text...", "author": "Author Name" }
  ],
  "page": 1,
  "hasNextPage": true,
  "hasPreviousPage": false,
  "fetchedAt": "2026-05-03T18:00:00.000Z"
}
```
