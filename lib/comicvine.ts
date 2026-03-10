import type { ComicVineIssue, ComicVineResponse } from "./types";

const COMICVINE_API_KEY = process.env.COMICVINE_API_KEY!;
const BASE_URL = "https://comicvine.gamespot.com/api";

function stripHtml(html: string | null): string | null {
  if (!html) return null;
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function searchComicVine(query: string): Promise<ComicVineIssue[]> {
  const params = new URLSearchParams({
    api_key: COMICVINE_API_KEY,
    format: "json",
    filter: `name:${query}`,
    field_list: "id,name,issue_number,image,description,volume,cover_date",
    limit: "10",
  });

  const url = `${BASE_URL}/issues/?${params.toString()}`;

  const res = await fetch(url, {
    headers: {
      "User-Agent": "PanelPass/1.0",
    },
    next: { revalidate: 3600 }, // 1 hour cache
  });

  if (!res.ok) {
    throw new Error(`ComicVine API error: ${res.status} ${res.statusText}`);
  }

  const data: ComicVineResponse = await res.json();

  if (data.status_code !== 1) {
    throw new Error(`ComicVine API returned status ${data.status_code}: ${data.error}`);
  }

  return data.results.map((issue) => ({
    ...issue,
    description: stripHtml(issue.description),
  }));
}

export async function getNewReleases(limit = 20): Promise<ComicVineIssue[]> {
  const params = new URLSearchParams({
    api_key: COMICVINE_API_KEY,
    format: "json",
    field_list: "id,name,issue_number,image,description,volume,cover_date",
    limit: String(limit),
    sort: "cover_date:desc",
    filter: "cover_date:2024-01-01|2026-12-31",
  });

  const url = `${BASE_URL}/issues/?${params.toString()}`;

  const res = await fetch(url, {
    headers: {
      "User-Agent": "PanelPass/1.0",
    },
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new Error(`ComicVine API error: ${res.status} ${res.statusText}`);
  }

  const data: ComicVineResponse = await res.json();

  if (data.status_code !== 1) {
    throw new Error(`ComicVine API returned status ${data.status_code}: ${data.error}`);
  }

  return data.results.map((issue) => ({
    ...issue,
    description: stripHtml(issue.description),
  }));
}

export async function getComicVineIssue(id: number): Promise<ComicVineIssue | null> {
  const params = new URLSearchParams({
    api_key: COMICVINE_API_KEY,
    format: "json",
    field_list: "id,name,issue_number,image,description,volume,cover_date",
  });

  const url = `${BASE_URL}/issue/4000-${id}/?${params.toString()}`;

  const res = await fetch(url, {
    headers: {
      "User-Agent": "PanelPass/1.0",
    },
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    return null;
  }

  const data = await res.json();

  if (data.status_code !== 1) {
    return null;
  }

  return {
    ...data.results,
    description: stripHtml(data.results.description),
  };
}

export function comicVineIssueToComic(issue: ComicVineIssue) {
  return {
    title: issue.name || `${issue.volume?.name} #${issue.issue_number}`,
    issue_number: issue.issue_number || null,
    series_name: issue.volume?.name || null,
    description: issue.description,
    cover_url: issue.image?.small_url || issue.image?.medium_url || null,
    external_id: String(issue.id),
    release_date: issue.cover_date || null,
    genres: [] as string[],
    avg_rating: 0,
    total_ratings: 0,
    trending_score: 0,
  };
}
