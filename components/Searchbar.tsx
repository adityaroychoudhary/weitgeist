"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { SearchIcon } from "lucide-react";

import type { SearchResult } from "@/lib/wikipedia";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

export function InputButtonGroup() {
  const router = useRouter();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    }

    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  // Fetch suggestions after a 250ms pause in typing
  useEffect(() => {
    if (query.trim().length < 2) return;

    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
          signal: ctrl.signal,
        });
        const data: SearchResult[] = await res.json();
        setResults(data);
        setActiveIndex(-1);
      } catch (e) {
        if ((e as Error).name !== "AbortError") console.error(e);
      }
    }, 250);

    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    setQuery(value);
    setOpen(true);

    if (value.trim().length < 2) {
      setResults([]);
      setActiveIndex(-1);
    }
  }

  function openResult(r: SearchResult) {
    setOpen(false);
    setQuery("");
    setResults([]);
    setActiveIndex(-1);
    router.push(`/wiki/${encodeURIComponent(r.key)}`);
  }

  // Used by Enter and by the Search button
  function submit() {
    const target = results[activeIndex] ?? results[0];
    if (target) openResult(target);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => (results.length ? (i + 1) % results.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) =>
        results.length ? (i <= 0 ? results.length - 1 : i - 1) : -1,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  }

  const showList = open && results.length > 0;

  return (
    <div className="relative w-full">
      <InputGroup>
        <InputGroupInput
          ref={inputRef}
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          placeholder="Search articles"
          role="combobox"
          aria-expanded={showList}
          aria-controls={`${inputId}-results`}
          aria-activedescendant={
            showList && activeIndex >= 0
              ? `${inputId}-result-${activeIndex}`
              : undefined
          }
          aria-autocomplete="list"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton onClick={submit} aria-label="Search">
            Search
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

      {showList && (
        <ul
          id={`${inputId}-results`}
          role="listbox"
          className="absolute top-full z-50 mt-2 w-full overflow-hidden rounded-xl border border-white/10 bg-popover p-1 text-popover-foreground shadow-lg"
        >
          {results.map((r, i) => (
            <li
              key={r.key}
              id={`${inputId}-result-${i}`}
              role="option"
              aria-selected={i === activeIndex}
              onMouseDown={(e) => {
                e.preventDefault(); // keep focus in the input
                openResult(r);
              }}
              onMouseEnter={() => setActiveIndex(i)}
              className={`flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 ${
                i === activeIndex ? "bg-white/10" : ""
              }`}
            >
              {r.thumbnail ? (
                <Image
                  src={r.thumbnail}
                  alt=""
                  width={40}
                  height={40}
                  className="size-10 shrink-0 rounded-md object-cover"
                />
              ) : (
                <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-white/5">
                  <SearchIcon className="size-4 opacity-50" />
                </div>
              )}
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{r.title}</div>
                {r.description && (
                  <div className="truncate text-xs text-muted-foreground">
                    {r.description}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
