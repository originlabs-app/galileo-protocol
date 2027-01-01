import * as path from "node:path";
import { getSpecCategories, getSpecifications } from "@/lib/specifications";
import { buildSpecHref } from "@/lib/specs-navigation";

const GITHUB_ROOT = "https://github.com/originlabs-app/galileo-protocol";

/** Hosts used as identifiers in the specifications; only "www" is online today. */
const ILLUSTRATIVE_URL = /https?:\/\/(?!www\.)[a-z\d-]+\.galileoprotocol\.io/i;

export function hasIllustrativeUrl(content: string): boolean {
  return ILLUSTRATIVE_URL.test(content);
}

/** The parts of an HTML syntax tree node this module reads or writes. */
interface TreeNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: TreeNode[];
}

function visitElements(node: TreeNode, visit: (element: TreeNode) => void) {
  if (node.type === "element") visit(node);
  node.children?.forEach((child) => visitElements(child, visit));
}

function textOf(node: TreeNode): string {
  return node.value ?? node.children?.map(textOf).join("") ?? "";
}

/** Same anchor as GitHub: a repeated heading gets "-1", "-2" and so on. */
function createSlugger() {
  const used = new Map<string, number>();
  return (heading: string) => {
    const base = heading
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, "")
      .replace(/ /g, "-");
    let slug = base;
    let count = used.get(base) ?? 0;
    while (used.has(slug)) slug = `${base}-${++count}`;
    used.set(base, count);
    used.set(slug, used.get(slug) ?? 0);
    return slug;
  };
}

/** Maps each specification file, as a path from the repository root, to its page. */
async function getSpecPages(): Promise<Map<string, string>> {
  const pages = new Map<string, string>();
  for (const category of await getSpecCategories()) {
    for (const spec of await getSpecifications(category)) {
      const file = path.posix.join(
        "specifications",
        category,
        spec.subcategory ?? "",
        spec.filename,
      );
      pages.set(file, buildSpecHref(spec));
    }
  }
  return pages;
}

/**
 * Builds the rehype plugin for one specification file. It gives every heading
 * an anchor and points relative links to the page on this site when there is
 * one, otherwise to the file on GitHub. Illustrative URLs are shown as text.
 */
export async function createSpecRehypePlugin(sourceFile: string) {
  const pages = await getSpecPages();

  function resolveHref(href: string): string {
    if (/^([a-z][a-z\d+.-]*:|#|\/)/i.test(href)) return href;
    const [target, anchor] = href.split("#", 2);
    const file = path.posix.join(path.posix.dirname(sourceFile), target);
    const hash = anchor ? `#${anchor}` : "";
    const page = pages.get(file);
    if (page) return `${page}${hash}`;
    return `${GITHUB_ROOT}/blob/main/${file}${hash}`;
  }

  return () => (tree: TreeNode) => {
    const slug = createSlugger();
    visitElements(tree, (element) => {
      const { tagName, properties } = element;
      if (!properties) return;
      if (tagName && /^h[1-6]$/.test(tagName)) {
        properties.id = slug(textOf(element));
      } else if (tagName === "a" && typeof properties.href === "string") {
        if (hasIllustrativeUrl(properties.href)) {
          element.tagName = "span";
          delete properties.href;
        } else {
          properties.href = resolveHref(properties.href);
        }
      }
    });
  };
}
