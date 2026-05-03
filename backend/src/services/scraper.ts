import axios from "axios";
import * as cheerio from "cheerio";

type Quote = {
  text: string;
  author: string;
};

type ScrapeResult = {
  quotes: Quote[];
  page: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

const BASE_URL = "https://quotes.toscrape.com";
const USERNAME = "admin";
const PASSWORD = "admin";

const mergeCookies = (cookies: string[]): string => {
  const cookieMap = new Map<string, string>();

  for (const cookie of cookies) {
    const firstPart = cookie.split(";")[0];
    if (!firstPart) {
      continue;
    }

    const separatorIndex = firstPart.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = firstPart.slice(0, separatorIndex).trim();
    const value = firstPart.slice(separatorIndex + 1).trim();
    cookieMap.set(key, value);
  }

  return Array.from(cookieMap.entries())
    .map(([key, value]) => `${key}=${value}`)
    .join("; ");
};

const getPageUrl = (page: number): string => {
  if (page <= 1) {
    return `${BASE_URL}/`;
  }

  return `${BASE_URL}/page/${page}/`;
};

export const fetchQuotes = async (page = 1): Promise<ScrapeResult> => {
  const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;

  const loginPageResponse = await axios.get(`${BASE_URL}/login`);
  const initialCookies = loginPageResponse.headers["set-cookie"] ?? [];
  const loginPage = cheerio.load(loginPageResponse.data);
  const csrfToken = loginPage("input[name='csrf_token']").attr("value");

  const loginPayload = new URLSearchParams({
    username: USERNAME,
    password: PASSWORD,
  });

  if (csrfToken) {
    loginPayload.append("csrf_token", csrfToken);
  }

  const loginResponse = await axios.post(`${BASE_URL}/login`, loginPayload, {
    headers: {
      Cookie: mergeCookies(initialCookies),
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });

  const authCookies = [
    ...initialCookies,
    ...(loginResponse.headers["set-cookie"] ?? []),
  ];

  const quotesPage = await axios.get(getPageUrl(safePage), {
    headers: {
      Cookie: mergeCookies(authCookies),
    },
  });

  const $ = cheerio.load(quotesPage.data);
  const quotes: Quote[] = [];

  $(".quote").each((_, el) => {
    const text = $(el).find(".text").text();
    const author = $(el).find(".author").text();

    quotes.push({ text, author });
  });

  return {
    quotes,
    page: safePage,
    hasNextPage: $(".pager .next a").length > 0,
    hasPreviousPage: $(".pager .previous a").length > 0,
  };
};