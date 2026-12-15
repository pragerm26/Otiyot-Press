import sys, json, pymupdf, collections
doc = pymupdf.open(sys.argv[1]); p = doc[0]
d = p.get_text("rawdict")
def heb(ch, enc):
    try: b = ch.encode(enc)
    except Exception: return None
    if len(b) == 1 and 0xE0 <= b[0] <= 0xFA: return chr(0x05D0 + b[0] - 0xE0)
    return None
# per font: which legacy encoding gives the most Hebrew
cnt = collections.defaultdict(collections.Counter)
for b in d["blocks"]:
    for l in b.get("lines", []):
        for s in l["spans"]:
            for c in s["chars"]:
                for enc in ("mac_roman", "cp1252"):
                    if heb(c["c"], enc): cnt[s["font"]][enc] += 1
enc_of = {f: (c.most_common(1)[0][0] if c else None) for f, c in cnt.items()}
print(json.dumps(enc_of), file=sys.stderr)
out = []
for b in d["blocks"]:
    for l in b.get("lines", []):
        for s in l["spans"]:
            for c in s["chars"]:
                ch = c["c"]; e = enc_of.get(s["font"])
                h = heb(ch, e) if e else None
                out.append({"c": h or ch, "raw": ch, "font": s["font"], "sz": round(s["size"], 1),
                            "x0": round(c["bbox"][0], 1), "x1": round(c["bbox"][2], 1), "y": round(c["origin"][1], 1)})
json.dump(out, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False)
print(len(out), "chars", file=sys.stderr)
