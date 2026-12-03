#!/usr/bin/env python3
"""화면 파일 CSP의 script-src를 'unsafe-inline' 대신 인라인 스크립트 해시(sha256)로 맞춰요.

python3 tools/csphash.py          빌드·수정 뒤: 해시를 새로 계산해서 고쳐요
python3 tools/csphash.py --check  점검 때: 해시가 안 맞으면 알려 줘요 (고치지 않음)
인라인 <script>를 고쳤으면 꼭 다시 실행해요. 안 하면 그 스크립트가 막혀서 화면이 안 떠요.
"""
import base64, hashlib, os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
ENTRY = next(p for p in ('android/assets/index.html', 'android/assets/public/index.html') if os.path.exists(p))
CHECK = '--check' in sys.argv
s = open(ENTRY, encoding='utf-8').read()
blocks = re.findall(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>', s, re.S)
hashes = ["'sha256-%s'" % base64.b64encode(hashlib.sha256(b.encode('utf-8')).digest()).decode() for b in blocks]
m = re.search(r'(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(")', s)
if not m: sys.exit('CSP 메타 태그를 못 찾았어요: ' + ENTRY)
parts = [p.strip() for p in m.group(2).split(';')]
out = []
for p in parts:
    if p.startswith('script-src'):
        toks = [t for t in p.split()[1:] if t != "'unsafe-inline'" and not t.startswith("'sha256-")]
        p = ' '.join(['script-src'] + toks + sorted(set(hashes)))
    out.append(p)
new = '; '.join(x for x in out if x)
if new == m.group(2):
    print('✅ CSP 해시 (%d개)' % len(hashes)); sys.exit(0)
if CHECK:
    print('❗ CSP 해시가 안 맞아요: python3 tools/csphash.py 를 실행해 주세요'); sys.exit(1)
s = s[:m.start(2)] + new + s[m.end(2):]
open(ENTRY, 'w', encoding='utf-8').write(s)
print('✅ CSP 해시 고침 (%d개)' % len(hashes))
