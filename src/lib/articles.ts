import fs from "node:fs";
import path from "node:path";

export interface ArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ArticleTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface TransactionalProduct {
  name: string;
  badge: string;
  exteriorDimensions: string;
  loadCapacity: string;
  material: string;
  obstacleClearance: string;
  priceTier: string;
  bestFor: string;
  summary: string;
  pros: string[];
  cons: string[];
  queryUS: string;
  queryES: string;
}

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface ArticleData {
  id: number;
  type: "transactional" | "informational";
  cluster: string;
  slug: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  title: string;
  metaDescription: string;
  publishedAt: string;
  updatedAt: string;
  wordCount: number;
  readTimeMinutes: number;
  requiresImage: boolean;
  imagePath: string | null;
  imageAlt: string | null;
  directAnswer: string;
  sections: ArticleSection[];
  comparisonTable: ArticleTable;
  products?: TransactionalProduct[];
  buyersGuide?: {
    heading: string;
    paragraphs: string[];
  };
  faqs: ArticleFaq[];
  relatedClusterSlugs: string[];
  amazonProductFocus: string;
}

const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");

let cache: ArticleData[] | null = null;
let slugMapCache: Map<string, ArticleData> | null = null;

export function getAllArticles(): ArticleData[] {
  if (cache) return cache;
  if (!fs.existsSync(ARTICLES_DIR)) {
    cache = [];
    slugMapCache = new Map();
    return cache;
  }
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json"));
  const items: ArticleData[] = [];
  for (const file of files) {
    try {
      const raw = fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8");
      items.push(JSON.parse(raw) as ArticleData);
    } catch {
      // skip malformed JSON
    }
  }
  items.sort((a, b) => a.id - b.id);
  cache = items;
  slugMapCache = new Map(items.map((a) => [a.slug, a]));
  return cache;
}

export function getArticleBySlug(slug: string): ArticleData | undefined {
  getAllArticles();
  return slugMapCache?.get(slug);
}

export function getArticlesByCluster(cluster: string): ArticleData[] {
  return getAllArticles().filter((a) => a.cluster === cluster);
}

export function getFeaturedTransactional(limit = 6): ArticleData[] {
  return getAllArticles()
    .filter((a) => a.type === "transactional" && a.imagePath)
    .slice(0, limit);
}

export function getFeaturedInformational(limit = 6): ArticleData[] {
  return getAllArticles()
    .filter((a) => a.type === "informational")
    .slice(0, limit);
}
