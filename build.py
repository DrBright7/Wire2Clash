"""Build a standalone offline page using only the Python standard library."""
from pathlib import Path
import hashlib,base64,json
root=Path(__file__).resolve().parent
def read(name): return (root/name).read_text(encoding='utf8')
# This text ships inside every offline HTML. Fail before embedding a replaced profile.
demo=read('examples/demo.conf')
if hashlib.sha256(demo.encode()).hexdigest()!='5a1aa89db1a9648d594b41a9b906d19cd27ac453c1a048d6ec83f4a92fa0e6c8':
    raise SystemExit('Unexpected demo.conf. Restore the reviewed public fixture before building.')
js='const DEMO='+json.dumps(demo)+';\n'+read('src/core.js')+'\n'+read('src/en.js')+'\n'+read('src/ui.js')
# The JS sources use single-line literals. Keep line breaks for automatic semicolon insertion.
js='\n'.join(line.strip() for line in js.splitlines() if line.strip() and not line.lstrip().startswith('//'))
digest=base64.b64encode(hashlib.sha256(js.encode()).digest()).decode()
html=read('src/template.html').replace('__LOGO__',read('assets/logo.svg').strip()).replace('__HASH__',digest).replace('__JS__',js)
(root/'Wire2Clash.html').write_bytes(html.encode())
