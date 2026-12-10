/**
 * What makes a paragraph an FAQ item: a bold question, followed — on the very
 * next line (a soft break, no blank line) or in a following paragraph — by
 * its answer.
 *
 *     ## FAQs
 *
 *     **What does this regex query do?**
 *     It filters the Performance report down to only question-style queries.
 *
 * Because there is no blank line between them, CommonMark parses the question
 * and its first line of answer as ONE paragraph (`<strong>` followed by a
 * text node carrying the rest) — not two paragraphs. The rule below splits
 * that single paragraph at the end of its leading `<strong>` run; a later
 * paragraph with no leading `<strong>` is treated as more of the same answer,
 * so an author who prefers a blank line between question and answer still
 * gets one item rather than two.
 *
 * The reason this syntax and not a custom directive: every line here is
 * already CommonMark an author would write for emphasis. GitHub, a plain
 * editor, `/md/` and `llms-full.txt` all show a bold line followed by its
 * answer — nobody is misled and nothing is lost. This site alone turns the
 * pair into a click-to-expand accordion, scoped to the section titled "FAQs"
 * so an ordinary bold sentence elsewhere in a document never gets swept in.
 *
 * REHYPE, for the same reason `rehypeGithubAlerts` is: fumadocs serializes
 * the record's own markdown from the mdast, so rewriting in the remark phase
 * would publish this site's `<Accordions>` component to `/md/` and
 * `llms-full.txt` in place of the author's plain paragraphs.
 */

interface FaqNode {
  type: string;
  tagName?: string;
  children?: FaqNode[];
  value?: string;
  name?: string;
  attributes?: { type: "mdxJsxAttribute"; name: string; value: string }[];
}

const FAQ_HEADING = /^faqs?$/i;
const HEADING_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);

/** Plain text of a node, ignoring markup — used to read a heading or a question. */
function textOf(node: FaqNode): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(textOf).join("");
}

/** True for a text node holding only whitespace, the padding remark leaves between inline nodes. */
function isBlankText(node: FaqNode): boolean {
  return node.type === "text" && (node.value ?? "").trim() === "";
}

/**
 * Splits a paragraph that OPENS with a bold run into its question (the bold
 * run's text) and answer (everything after it, re-wrapped as a paragraph so
 * the accordion content renders as ordinary flow — leading soft-break
 * whitespace trimmed, since it is only the newline remark leaves after the
 * closing `**`).
 */
function splitFaqParagraph(node: FaqNode): { question: string; answer: FaqNode[] } | null {
  if (node.type !== "element" || node.tagName !== "p") return null;
  const children = node.children ?? [];
  let i = 0;
  while (i < children.length && isBlankText(children[i] as FaqNode)) i++;
  const first = children[i];
  if (!first || first.type !== "element" || first.tagName !== "strong") return null;
  const question = textOf(first).trim();
  if (!question) return null;

  const rest = children.slice(i + 1).map((child) => ({ ...child }));
  if (rest.length > 0 && rest[0]?.type === "text") {
    rest[0] = { ...rest[0], value: (rest[0].value ?? "").replace(/^\s+/, "") };
  }
  const answer: FaqNode[] =
    rest.length > 0 ? [{ type: "element", tagName: "p", children: rest } as FaqNode] : [];
  return { question, answer };
}

function isHeading(node: FaqNode): boolean {
  return node.type === "element" && !!node.tagName && HEADING_TAGS.has(node.tagName);
}

/** `<Accordion title="…">answer nodes</Accordion>`, as an mdxJsxFlowElement. */
function accordionItem(title: string, answer: FaqNode[]): FaqNode {
  return {
    type: "mdxJsxFlowElement",
    name: "Accordion",
    attributes: [{ type: "mdxJsxAttribute", name: "title", value: title }],
    children: answer,
  } as unknown as FaqNode;
}

/**
 * Converts the question/answer paragraphs following an "FAQs" heading into
 * one `<Accordions>` block, stopping at the next heading, the footnotes
 * section, or the end of the document — whichever comes first.
 */
function convertFaqSection(children: FaqNode[], headingIndex: number): FaqNode[] {
  let end = children.length;
  for (let i = headingIndex + 1; i < children.length; i++) {
    const node = children[i];
    if (node && (isHeading(node) || node.tagName === "section")) {
      end = i;
      break;
    }
  }

  const items: FaqNode[] = [];

  for (let i = headingIndex + 1; i < end; i++) {
    const node = children[i];
    if (!node) continue;
    const split = splitFaqParagraph(node);
    if (split) {
      items.push(accordionItem(split.question, split.answer));
    } else if (items.length > 0) {
      // A paragraph with no leading bold run is more of the PREVIOUS
      // question's answer — the author left a blank line before it.
      items[items.length - 1]?.children?.push(node);
    }
  }

  if (items.length === 0) return children;

  const accordions: FaqNode = {
    type: "mdxJsxFlowElement",
    name: "Accordions",
    // Scopes app/global.css's centered, click-to-expand FAQ styling to only
    // this block, never fumadocs' own default (left-aligned) accordion look.
    attributes: [{ type: "mdxJsxAttribute", name: "className", value: "faq-accordions" }],
    children: items,
  } as unknown as FaqNode;

  return [...children.slice(0, headingIndex + 1), accordions, ...children.slice(end)];
}

/**
 * Depth-first, so an "FAQs" section nested in a tab or split still converts.
 * Only the FIRST "FAQs" heading at a given level is acted on — a document
 * has one FAQ section, and looping further after replacing the array would
 * have to re-derive indices against the now-shorter list for no real gain.
 */
function convertFaqs(node: FaqNode): void {
  const children = node.children;
  if (!children) return;

  for (const child of children) convertFaqs(child);

  const headingIndex = children.findIndex(
    (child) => isHeading(child) && FAQ_HEADING.test(textOf(child).trim()),
  );
  if (headingIndex !== -1) node.children = convertFaqSection(children, headingIndex);
}

export function rehypeFaqAccordion(): (tree: FaqNode) => void {
  return (tree: FaqNode): void => {
    convertFaqs(tree);
  };
}
