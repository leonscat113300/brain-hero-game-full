#!/usr/bin/env python3
"""Fast line-based scanner: (a) en: BiText fields containing Persian chars,
(b) ternaries whose BOTH branches are Persian (fa-only aria-labels),
excluding lines that clearly belong to the fa side (fa: prefix / fa ? pattern)."""
import os, re

FA = re.compile(r"[\u0600-\u06FF]")
ROOT = "/home/z/my-project/src"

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
            for idx, line in enumerate(lines):
                # (a) en: field line containing Persian
                if re.search(r"\ben\s*:", line) and FA.search(line):
                    # join continuation lines (ternary may span 2-4 lines)
                    joined = line
                    k = idx + 1
                    while k < len(lines) and k - idx < 5:
                        joined += " " + lines[k]
                        if re.search(r"[,}]\s*$", lines[k]):
                            break
                        k += 1
                    if FA.search(joined):
                        hits.append((path, idx + 1, "en-field", joined.strip()[:170]))
                # (b) both-branches-Persian ternary on one line (fa-only labels)
                for m in re.finditer(r'\?\s*("(?:[^"\\]|\\.)*")\s*:\s*("(?:[^"\\]|\\.)*")', line):
                    b1, b2 = m.group(1), m.group(2)
                    if FA.search(b1) and FA.search(b2):
                        before = line[: m.start()]
                        after = line[m.end():]
                        # skip if this sits inside a fa-side wrapper on the same line:
                        # pattern  fa ? ( ... ) : <en ternary>  -> the en side follows after ")"
                        wrapped_fa = re.search(r'\bfa\s*===?\s*(?:"fa"|"en")\s*\?\s*\(', before) or re.search(r'\bfa\s*\?\s*\($', before) or re.search(r'\bfa\s*\?\s*\(', before)
                        has_en_after = re.search(r'\)\s*:\s*\w', after) or re.search(r'\)\s*:\s*"', after) or re.search(r'\)\s*:\s*`', after)
                        if wrapped_fa and has_en_after:
                            continue  # fa branch of a proper bilingual ternary
                        hits.append((path, idx + 1, "fa-only", f"{b1} : {b2}"[:170]))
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
