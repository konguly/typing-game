import json,sys
g=[w.strip() for w in open(sys.argv[1])]
e=set(w.strip() for w in open(sys.argv[2]))
two=set("am an as at be by do go he hi if in is it me my no of oh ok on or ox so to up us we".split())
black=set("""sex sexy sexual sexually nude nudity porn drug drugs gun guns kill killed killing killer dead death die died dies dying murder rape gay lesbian bitch hell damn beer wine vodka whisky liquor alcohol casino gambling poker bet bets betting weapon weapons bomb bombs war wars terror terrorism terrorist suicide blood naked breast breasts butt hot hottest strip stripper drunk smoke smoking cigarette cigarettes tobacco cannabis marijuana viagra cialis penis vagina erotic adult adults dating escort escorts lingerie bikini thong kiss kissing hug fetish slave slaves nazi hitler jesus god christ church bible islam muslim jewish jew christian religion religious anna jun john texas ted dan tim tom jim joe bob ann ana na ne oe aa ae ai ti ta et en ee ii kg km cm mm ml de la le el es se te un une der das die von und och est""".split())
ok=[]
seen=set()
for w in g:
    if w in seen: continue
    seen.add(w)
    if not (w.isalpha() and w.isascii() and w in e): continue
    if w in black: continue
    if len(w)==1: continue
    if len(w)==2 and w not in two: continue
    if len(w)>10: continue
    ok.append(w)
order="etaoin shrdlcumwfgypbvk jxqz".replace(' ','')
levels=[("etaoin","")]
cur="etaoin"
for ch in "shrdlcumwfgypbvk":
    cur+=ch; levels.append((cur,ch))
cur+="jxqz"; levels.append((cur,"jxqz"))
out=[]
for i,(letters,new) in enumerate(levels):
    L=set(letters)
    pool=[w for w in ok if set(w)<=L and len(w)<=8]
    newp=[w for w in pool if new and any(c in w for c in new)] if new else pool
    oldp=[w for w in pool if w not in set(newp)]
    out.append({"letters":letters,"new":new or letters,"newWords":newp[:150],"oldWords":oldp[:150]})
    print(i+1,letters,new,len(pool),len(newp),newp[:25])
allw=ok
out.append({"letters":"abcdefghijklmnopqrstuvwxyz","new":"","newWords":[w for w in allw if 3<=len(w)<=6][:600],"oldWords":[]})
out.append({"letters":"abcdefghijklmnopqrstuvwxyz","new":"","newWords":[w for w in allw if 7<=len(w)<=10][:600],"oldWords":[]})
open(sys.argv[3],'w').write("window.LEVEL_WORDS="+json.dumps(out,separators=(',',':'))+";\n")
