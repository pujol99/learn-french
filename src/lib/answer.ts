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
