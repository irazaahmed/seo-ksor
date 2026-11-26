"use client";

import { Check, StickyNote } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactElement } from "react";

import { Button } from "@/components/ui/button";

/**
 * A reader's own notes on a document — kept in THEIR browser alone.
 *
 * There is no account-linked notes store (lib/source.ts has none, and adding
 * one would mean a schema, a sync endpoint and a privacy story this record
 * does not have). What a reader CAN always get, with no backend at all, is the
 * same per-viewer convenience the flashcard scheduler already uses
 * (components/flashcards.tsx's `ksor:flashcards:<path>`): a value that
 * survives a reload of this document, on this device, read by nobody else —
 * never synced, never sent to this site, never read by an agent.
 *
 * Keyed by the document's own url, exactly like the flashcard key is keyed by
 * the deck's path — so a note survives an edit to the document's body and
 * starts over only if the document's route itself changes.
 */

const STORAGE_PREFIX = "ksor:notes:";

function storageKey(slug: string): string {
  return `${STORAGE_PREFIX}${slug}`;
}

function readPersisted(slug: string): string {
  try {
    return window.localStorage.getItem(storageKey(slug)) ?? "";
  } catch {
    // Storage disabled or a private window: the box opens empty rather than
    // refusing to open at all.
    return "";
  }
}

function writePersisted(slug: string, value: string): void {
  try {
    if (value === "") window.localStorage.removeItem(storageKey(slug));
    else window.localStorage.setItem(storageKey(slug), value);
  } catch {
    // Nothing to recover to — a reader who cannot write storage already saw
    // that nothing they type is persisting (the "Saved" tick never appears).
  }
}

export function LessonNotes({
  slug,
  compact = false,
}: {
  /** The document's own url — the per-document storage key. */
  readonly slug: string;
  /** Icon only, for the one-line strip a phone gets. */
  readonly compact?: boolean;
}): ReactElement {
  const [open, setOpen] = useState(false);
  // Server and first client render must agree (no hydration mismatch), so the
  // box starts empty and reads localStorage only after mounting — the same
  // rule flashcards.tsx follows for its own persisted state.
  const [value, setValue] = useState("");
  const [saved, setSaved] = useState(true);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setValue(readPersisted(slug));
  }, [slug]);

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target) === true) return;
      if (triggerRef.current?.contains(target) === true) return;
      setOpen(false);
    };
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const onChange = useCallback(
    (next: string) => {
      setValue(next);
      setSaved(false);
      if (timer.current !== null) clearTimeout(timer.current);
      // Debounced, not on every keystroke: localStorage is synchronous and a
      // reader typing a paragraph does not need a write per character.
      timer.current = setTimeout(() => {
        writePersisted(slug, next);
        setSaved(true);
      }, 400);
    },
    [slug],
  );

  return (
    <div className="relative inline-block">
      <Button
        ref={triggerRef}
        type="button"
        variant="ghost"
        size="sm"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
        className="h-auto gap-1.5 px-2 py-1 font-mono text-[0.6875rem] tracking-[0.14em] text-fd-muted-foreground uppercase hover:text-fd-foreground"
      >
        <StickyNote aria-hidden className="size-3.5" />
        {compact ? <span className="sr-only">Notes</span> : "Notes"}
        {value === "" ? null : <span aria-hidden className="size-1.5 rounded-full bg-fd-primary" />}
      </Button>

      {open ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Your notes on this document"
          className="absolute top-full left-0 z-20 mt-2 w-72 rounded-lg border border-fd-border bg-fd-popover p-3 text-fd-popover-foreground shadow-lg sm:w-80"
        >
          <textarea
            autoFocus
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Your own notes on this lesson…"
            rows={6}
            className="w-full resize-y rounded-md border border-fd-border bg-fd-background p-2 text-sm text-fd-foreground placeholder:text-fd-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
          />
          <p className="mt-2 flex items-center gap-1.5 text-[0.6875rem] text-fd-muted-foreground">
            {saved ? (
              <>
                <Check aria-hidden className="size-3" />
                Saved privately in this browser — nobody else sees it.
              </>
            ) : (
              "Saving…"
            )}
          </p>
        </div>
      ) : null}
    </div>
  );
}
