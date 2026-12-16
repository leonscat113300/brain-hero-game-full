#!/usr/bin/env python3
"""Scan all game level files (and level metadata) for Persian text inside
`en:` fields of BiText objects, and for `lang === "fa" ? X : Y` ternaries
whose English branch (Y) contains Persian characters."""
import os, re, sys, json

ROOT = "/home/z/my-project/src"
FA = re.compile(r"[\u0600-\u06FF\u200c\u200d]")

def scan_en_fields(text):
    """find `en: "..."` / `en: '...'` (incl. template literals) containing FA chars"""
    out = []
    for m in re.finditer(r'\ben\s*:\s*(`[^`]*`|"(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\')', text):
        lit = m.group(1)
        if FA.search(lit):
            line = text[: m.start()].count("\n") + 1
            out.append((line, lit[:120]))
    return out

def scan_ternaries(text):
    """find `lang === "fa" ? "fa..." : "en..."` where the EN branch has FA chars.
    Simple heuristic: match ternary pairs on one logical line."""
    out = []
    for m in re.finditer(r'\?\s*("(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\'|`[^`]*`)\s*:\s*("(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\'|`[^`]*`)', text):
        en = m.group(2)
        if FA.search(en):
            line = text[: m.start()].count("\n") + 1
            out.append((line, en[:120]))
    return out

def scan_en_functions(text):
    """find `en("...")` helper calls containing FA chars (some files use helper bi/en)."""
    out = []
    for m in re.finditer(r'\ben\s*\(\s*("(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\'|`[^`]*`)', text):
        lit = m.group(1)
        if FA.search(lit):
            line = text[: m.start()].count("\n") + 1
            out.append((line, lit[:120]))
    return out

def main():
    hits = {}
    for dirpath, _, files in os.walk(ROOT):
        for f in files:
            if not f.endswith((".tsx", ".ts")):
                continue
            path = os.path.join(dirpath, f)
            if "skills/" in path or "examples/" in path or "tests/" in path:
                continue
            text = open(path, encoding="utf-8").read()
            findings = []
            for line, lit in scan_en_fields(text):
                findings.append(("en-field", line, lit))
            for line, lit in scan_ternaries(text):
                findings.append(("ternary-en", line, lit))
            for line, lit in scan_en_functions(text):
                findings.append(("en-call", line, lit))
            if findings:
                hits[path] = findings
    total = sum(len(v) for v in hits.values())
    print(f"TOTAL FINDINGS: {total} in {len(hits)} files")
    for path in sorted(hits):
        rel = os.path.relpath(path, "/home/z/my-project")
        print(f"\n== {rel} ==")
        for kind, line, lit in hits[path]:
            print(f"  [{kind}:{line}] {lit}")

if __name__ == "__main__":
    main()
