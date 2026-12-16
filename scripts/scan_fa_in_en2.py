#!/usr/bin/env python3
"""Robust scanner: for every BiText object `{ fa: <expr>, en: <expr> }` in the
game sources, extract the FULL en expression (balanced delimiters) and flag
Persian characters inside it. Also flags standalone Persian-only ternaries
(no lang condition) like `cond ? "فارسی" : "فارسی ۲"` used in aria-labels."""
import os, re

FA = re.compile(r"[\u0600-\u06FF]")
ROOT = "/home/z/my-project/src"

def extract_expr(text, i):
    """Extract a JS expression starting at index i (after `fa:` / `en:`).
    Balances (), [], {}, backticks, quotes; stops at a top-level comma."""
    depth = 0
    j = i
    n = len(text)
    in_str = None  # '"', "'", '`'
    while j < n:
        c = text[j]
        if in_str:
            if c == "\\":
                j += 2
                continue
            if c == in_str:
                in_str = None
            j += 1
            continue
        if c in "\"'`":
            in_str = c
        elif c in "([{":
            depth += 1
        elif c in ")]}":
            depth -= 1
        elif c == "," and depth == 0:
            break
        elif c in "}" and depth == 0:
            break
        j += 1
    return text[i:j].strip(), j

def scan():
    hits = []
    for dirpath, _, files in os.walk(ROOT):
        for f in files:
            if not f.endswith((".tsx", ".ts")):
                continue
            path = os.path.join(dirpath, f)
            if "skills/" in path or "examples/" in path or "tests/" in path:
                continue
            text = open(path, encoding="utf-8").read()
            lines = text.split("\n")
            # 1) BiText objects: fa: expr , en: expr
            for m in re.finditer(r"\bfa\s*:\s*", text):
                fa_expr, end = extract_expr(text, m.end())
                em = re.compile(r"\ben\s*:\s*").search(text, end)
                if not em or em.start() > end + 40:
                    continue
                en_expr, _ = extract_expr(text, em.end())
                if FA.search(en_expr):
                    line = text[: m.start()].count("\n") + 1
                    hits.append((path, line, "bi-en", en_expr[:150]))
            # 2) en: field directly containing FA (covers en: "..."), already via #1
            # 3) Persian-only ternaries without lang condition (aria-labels etc.)
            for m in re.finditer(r'(\w[\w.\]\[]*)\s*===?\s*("[\w-]+"|\x27[\w-]+\x27)\s*\?\s*("(?:[^"\\]|\\.)*")\s*:\s*("(?:[^"\\]|\\.)*")', text):
                b1, b2 = m.group(3), m.group(4)
                if FA.search(b1) and FA.search(b2):
                    line = text[: m.start()].count("\n") + 1
                    # skip when wrapped by fa-ternary (fa ? (x?a:b) : x?en1:en2) — check 120 chars before
                    before = text[max(0, m.start() - 160): m.start()]
                    if re.search(r'\bfa\s*\?\s*\(\s*$', before) or re.search(r'lang\s*===?\s*"fa"\s*\?\s*\(\s*$', before):
                        continue
                    hits.append((path, line, "fa-only-ternary", f"{b1} : {b2}"[:150]))
    return hits

def main():
    hits = scan()
    print(f"TOTAL: {len(hits)}")
    for path, line, kind, snippet in sorted(hits):
        rel = os.path.relpath(path, "/home/z/my-project")
        print(f"{rel}:{line} [{kind}]")
        print(f"    {snippet}")

if __name__ == "__main__":
    main()
