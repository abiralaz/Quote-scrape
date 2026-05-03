import { useEffect, useMemo, useState } from "react";
import "./App.css";

type Quote = {
  text: string;
  author: string;
};

type QuotesResponse = {
  quotes: Quote[];
  page: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  fetchedAt: string;
};

const API_BASE_URL = "http://localhost:4000";

function App() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formattedLastUpdated = useMemo(() => {
    if (!lastUpdated) {
      return "Not fetched yet";
    }

    return new Date(lastUpdated).toLocaleString();
  }, [lastUpdated]);

  const loadQuotes = async (targetPage = 1) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/quotes?page=${targetPage}`
      );

      if (!response.ok) {
        throw new Error("Unable to fetch quotes.");
      }

      const data: QuotesResponse = await response.json();
      setQuotes(data.quotes);
      setPage(data.page);
      setHasNextPage(data.hasNextPage);
      setHasPreviousPage(data.hasPreviousPage);
      setLastUpdated(data.fetchedAt);
    } catch {
      setError("Could not fetch data. Make sure backend is running.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadQuotes(1);
  }, []);

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <h1>Quotes Dashboard</h1>
        <p>Scraped from quotes.toscrape.com after login.</p>
      </header>

      <section className="controls">
        <button
          type="button"
          onClick={() => loadQuotes(page)}
          disabled={isLoading}
        >
          {isLoading ? "Refreshing..." : "Refresh Data"}
        </button>
        <p>
          Last updated: <strong>{formattedLastUpdated}</strong>
        </p>
      </section>

      <section className="pager">
        <button
          type="button"
          onClick={() => loadQuotes(page - 1)}
          disabled={isLoading || !hasPreviousPage}
        >
          Previous
        </button>
        <span>Page {page}</span>
        <button
          type="button"
          onClick={() => loadQuotes(page + 1)}
          disabled={isLoading || !hasNextPage}
        >
          Next
        </button>
      </section>

      {error ? <p className="error">{error}</p> : null}

      <section className="quotes-grid">
        {quotes.map((quote) => (
          <article className="quote-card" key={`${quote.text}-${quote.author}`}>
            <blockquote>{quote.text}</blockquote>
            <p className="author">- {quote.author}</p>
          </article>
        ))}
      </section>
    </main>
  );
}

export default App;
