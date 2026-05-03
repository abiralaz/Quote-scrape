import cors from "cors";
import express from "express";
import { fetchQuotes } from "./services/scraper";

const app = express();
const PORT = 4000;

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/quotes", async (req, res) => {
  const pageParam = Number(req.query.page);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  try {
    const data = await fetchQuotes(page);
    res.json({
      ...data,
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Failed to fetch quotes", error);
    res.status(500).json({
      message: "Failed to fetch quotes data from source website.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
