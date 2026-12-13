export type Verdict = "correct" | "accent" | "article" | "wrong";

const ARTICLES = /^(?:(?:le|la|les|un|une|des|el|els|uns|unes)\s+|l')/;

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/\([^)]*\)/g, "") // drop notes like "(formal)"
    .replace(/[’`´]/g, "'")
    .replace(/[.!?¡¿,;:]/g, "")
    .replace(/\s*'\s*/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

const stripAccents = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "");
const loose = (s: string) => stripAccents(s).replace(/['\s-]/g, "");
const stripArticle = (s: string) => s.replace(ARTICLES, "");

/** "Heureux / Heureuse" -> ["heureux", "heureuse", "heureux / heureuse"] */
function alternatives(expected: string): string[] {
  const whole = normalize(expected);
  const parts = expected.split("/").map(normalize).filter(Boolean);
  return [whole.replace(/\s*\/\s*/g, " / "), ...parts];
}

/**
 * Compare a typed answer with the expected one.
 * - articleRequired: when answering in French, the article carries the gender, so a missing one is flagged.
 */
export function checkAnswer(guess: string, expected: string, articleRequired: boolean): Verdict {
  const g = normalize(guess).replace(/\s*\/\s*/g, " / ");
  if (!g) return "wrong";
  const alts = alternatives(expected);

  if (alts.includes(g)) return "correct";
  if (!articleRequired && alts.map(stripArticle).includes(stripArticle(g))) return "correct";

  const noAccents = (xs: string[]) => xs.map(stripAccents);
  if (noAccents(alts).includes(stripAccents(g))) return "accent";

  const bare = alts.map(stripArticle);
  if (bare.includes(stripArticle(g)) || noAccents(bare).includes(stripAccents(stripArticle(g)))) {
    return articleRequired ? "article" : "accent";
  }
  // Only apostrophes / spaces / hyphens differ ("d abord" vs "d'abord")
  if (alts.map(loose).includes(loose(g))) return "accent";
  return "wrong";
}

function levenshtein(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

const core = (s: string) => loose(stripArticle(normalize(s.split("/")[0])));

/** True when the French and Catalan words look alike (e.g. "la porte" / "la porta"). */
export function isCognate(fr: string, ca: string): boolean {
  const a = core(fr);
  const b = core(ca);
  if (a.length < 3 || b.length < 3) return a === b;
  return 1 - levenshtein(a, b) / Math.max(a.length, b.length) >= 0.6;
}
