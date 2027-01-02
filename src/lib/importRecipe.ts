import http from "node:http";
import https from "node:https";
import dns from "node:dns";
import net from "node:net";
import zlib from "node:zlib";
import { parseYield } from "@/lib/servings";

export type ImportedRecipe = {
  title: string;
  ingredients: string[];
  instructions: string;
  link: string;
  image?: string;
  servings?: number;
};

// An error whose message is safe to show to the user.
export class ImportError extends Error {}

const MAX_BYTES = 10 * 1024 * 1024;
const TIMEOUT_MS = 8000;
const MAX_REDIRECTS = 3;

const blocked = new net.BlockList();
for (const [address, prefix] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
  ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24],
  ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15],
  ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 3],
] as [string, number][]) {
  blocked.addSubnet(address, prefix, "ipv4");
}
for (const [address, prefix] of [
  ["2001::", 23], ["2001:db8::", 32], ["2002::", 16], ["3fff::", 20],
] as [string, number][]) {
  blocked.addSubnet(address, prefix, "ipv6");
}
const publicIpv6 = new net.BlockList();
publicIpv6.addSubnet("2000::", 3, "ipv6");

export function isPublicAddress(address: string): boolean {
  const family = net.isIP(address);
  if (family === 4) return !blocked.check(address, "ipv4");
  if (family === 6) return publicIpv6.check(address, "ipv6") && !blocked.check(address, "ipv6");
  return false;
}

// Checked at connection time, so a hostname can't switch to a private address after validation.
const publicLookup: net.LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error, "", 4);
    if (!addresses.length || !addresses.every(({ address }) => isPublicAddress(address))) {
      return callback(new ImportError("That address can't be imported."), "", 4);
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
};

function parseUrl(input: string, base?: URL): URL {
  let url: URL;
  try {
    url = new URL(input, base);
  } catch {
    throw new ImportError("Enter a full recipe link, starting with https://");
  }
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (
    !["http:", "https:"].includes(url.protocol) || url.port || url.username || url.password ||
    (net.isIP(host) && !isPublicAddress(host))
  ) {
    throw new ImportError("That address can't be imported.");
  }
  return url;
}

function decompress(body: Buffer, encoding?: string): Buffer {
  const options = { maxOutputLength: MAX_BYTES };
  if (encoding === "gzip") return zlib.gunzipSync(body, options);
  if (encoding === "deflate") return zlib.inflateSync(body, options);
  if (encoding === "br") return zlib.brotliDecompressSync(body, options);
  return body;
}

function request(url: URL, accept: string, signal: AbortSignal): Promise<{ redirect?: string; body: Buffer; type: string }> {
  return new Promise((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;
    const req = client.get(url, {
      agent: false,
      lookup: publicLookup,
      signal,
      headers: { Accept: accept, "Accept-Encoding": "gzip, br", "User-Agent": "Mozilla/5.0 (compatible; RecipeImporter/1.0)" },
    }, (res) => {
      const status = res.statusCode || 0;
      if (status >= 300 && status < 400 && res.headers.location) {
        res.destroy();
        return resolve({ redirect: res.headers.location, body: Buffer.alloc(0), type: "" });
      }
      if (status !== 200) {
        res.destroy();
        return reject(new ImportError("That site wouldn't share the page. Please enter the recipe by hand."));
      }
      const chunks: Buffer[] = [];
      let size = 0;
      res.on("data", (chunk: Buffer) => {
        size += chunk.length;
        if (size > MAX_BYTES) return res.destroy(new ImportError("That page is too large to import."));
        chunks.push(chunk);
      });
      res.on("error", reject);
      res.on("end", () => {
        try {
          resolve({
            body: decompress(Buffer.concat(chunks), res.headers["content-encoding"]),
            type: (res.headers["content-type"] || "").split(";")[0].trim().toLowerCase(),
          });
        } catch (error) {
          reject(error);
        }
      });
    });
    req.on("error", reject);
  });
}

const entities: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", deg: "°",
  frac12: "½", frac14: "¼", frac34: "¾", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘",
};

function lines(value: unknown): string[] {
  if (typeof value !== "string") return [];
  return value
    .replace(/<br\s*\/?>|<\/(p|li|div)>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (match, code: string) => {
      if (code[0] !== "#") return entities[code.toLowerCase()] ?? match;
      const point = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return point <= 0x10ffff ? String.fromCodePoint(point) : match;
    })
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function findRecipe(node: any): any {
  if (!node || typeof node !== "object") return null;
  if (!Array.isArray(node) && [node["@type"]].flat().includes("Recipe")) return node;
  for (const child of Object.values(node)) {
    const found = findRecipe(child);
    if (found) return found;
  }
  return null;
}

function steps(node: any): string[] {
  if (Array.isArray(node)) return node.flatMap(steps);
  if (typeof node === "string") return lines(node);
  if (!node || typeof node !== "object") return [];
  if (node.itemListElement) return steps(node.itemListElement);
  const text = lines(node.text || node.name).join(" ");
  return text ? [text] : [];
}

// Inner HTML of the elements whose itemprop or class includes the given name.
function elements(html: string, attribute: "itemprop" | "class", name: string): string[] {
  const opening = new RegExp(`<([a-z][a-z\\d]*)\\b[^>]*\\s${attribute}=["'](?:[^"']*\\s)?${name}(?:\\s[^"']*)?["'][^>]*>`, "gi");
  const found: string[] = [];
  for (const match of Array.from(html.matchAll(opening)).slice(0, 200)) {
    const start = match.index! + match[0].length;
    const tags = new RegExp(`<(/?)${match[1]}\\b[^>]*>`, "gi");
    tags.lastIndex = start;
    let depth = 1;
    for (let tag = tags.exec(html); tag; tag = tags.exec(html)) {
      depth += tag[1] ? -1 : 1;
      if (depth === 0) {
        found.push(html.slice(start, tag.index));
        break;
      }
    }
  }
  return found;
}

// Older sites and WordPress's Jetpack plugin label the visible recipe instead of embedding JSON.
function parseMarkup(page: string, link: string): ImportedRecipe | null {
  const start = page.search(/<[^>]+(schema\.org\/Recipe\b|["'\s]h-?recipe["'\s])/i);
  if (start < 0) return null;
  const html = page.slice(start).replace(/<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi, "");
  const first = (...options: [attribute: "itemprop" | "class", name: string][]) => {
    for (const [attribute, name] of options) {
      const found = elements(html, attribute, name);
      if (found.length) return found;
    }
    return [];
  };
  const title = lines(first(["class", "p-name"], ["itemprop", "name"])[0]).join(" ");
  const ingredients = first(["itemprop", "recipeIngredient"], ["itemprop", "ingredients"], ["class", "p-ingredient"])
    .map((item) => lines(item).join(" "))
    .filter(Boolean);
  const instructions = first(["itemprop", "recipeInstructions"], ["class", "e-instructions"]).flatMap(lines).join("\n");
  const servings = parseYield([
    ...first(["itemprop", "recipeYield"], ["itemprop", "yield"], ["class", "p-yield"]).map((item) => lines(item).join(" ")),
    ...metaContents(html, ["recipeYield"]),
  ]);
  return title && (ingredients.length || instructions) ? { title, ingredients, instructions, link, servings } : null;
}

function imageUrls(node: any): string[] {
  if (Array.isArray(node)) return node.flatMap(imageUrls);
  if (typeof node === "string") return lines(node);
  return node && typeof node === "object" ? imageUrls(node.url ?? node.contentUrl) : [];
}

// The content of the first named <meta> tag that has any.
function metaContents(html: string, names: string[]): string[] {
  for (const name of names) {
    for (const [tag] of Array.from(html.matchAll(/<meta\b[^>]*>/gi))) {
      if (!new RegExp(`\\s(?:property|name|itemprop)=["']?${name}["'\\s/>]`, "i").test(tag)) continue;
      const content = tag.match(/\scontent=(?:"([^"]*)"|'([^']*)')/i);
      const found = lines(content?.[1] ?? content?.[2]);
      if (found.length) return found;
    }
  }
  return [];
}

// The page's link-preview photo, which is nearly always the hero photo.
const previewImage = (html: string) => metaContents(html, ["og:image", "og:image:secure_url", "twitter:image"]);

// WordPress names its cropped copies like photo-225x225.jpg, so prefer the original, then the widest crop.
function pickImage(candidates: string[], link: string): string | undefined {
  const width = (url: string) => Number(url.match(/-(\d+)x\d+\.\w+(?:\?.*)?$/)?.[1] ?? Infinity);
  let best: string | undefined;
  for (const candidate of candidates) {
    try {
      const url = parseUrl(candidate, new URL(link)).href;
      if (!best || width(url) > width(best)) best = url;
    } catch {
      // Skip addresses that can't be imported.
    }
  }
  return best;
}

// Most recipe sites embed schema.org Recipe data for search engines.
export function parseRecipe(html: string, link: string): ImportedRecipe {
  const scripts = Array.from(html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi));
  for (const [, json] of scripts) {
    let recipe: any;
    try {
      recipe = findRecipe(JSON.parse(json));
    } catch {
      continue;
    }
    if (!recipe) continue;
    const title = lines(recipe.name).join(" ");
    const ingredients = [recipe.recipeIngredient ?? recipe.ingredients ?? []].flat()
      .map((item) => lines(item).join(" "))
      .filter(Boolean);
    const instructions = steps(recipe.recipeInstructions).join("\n");
    if (title && (ingredients.length || instructions)) {
      const image = pickImage(imageUrls(recipe.image), link) ?? pickImage(previewImage(html), link);
      return { title, ingredients, instructions, link, image, servings: parseYield(recipe.recipeYield ?? recipe.yield) };
    }
  }
  const recipe = parseMarkup(html, link);
  if (recipe) return { ...recipe, image: pickImage(previewImage(html), link) };
  throw new ImportError("No recipe found on that page. Please enter it by hand.");
}

async function download(input: string, accept: string) {
  let url = parseUrl(input);
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    const { redirect, body, type } = await request(url, accept, signal);
    if (!redirect) return { body, type, link: url.href };
    url = parseUrl(redirect, url);
  }
  throw new ImportError("That link redirects too many times.");
}

export async function importRecipe(input: string): Promise<ImportedRecipe> {
  const { body, link } = await download(input, "text/html");
  return parseRecipe(body.toString("utf8"), link);
}

const imageExtensions: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif", "image/gif": "gif",
};

export async function downloadImage(input: string) {
  const { body, type } = await download(input, "image/jpeg,image/png,image/webp");
  const extension = imageExtensions[type];
  if (!extension || !body.length) throw new ImportError("That photo can't be imported.");
  return { body, type, extension };
}
