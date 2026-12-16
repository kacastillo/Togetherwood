from pathlib import Path
import re, subprocess, sys, shutil, tempfile
p=Path('studio/world/pixel-actors.js')
if not p.is_file(): sys.exit('Run from Togetherwood project root.')
s=p.read_text(); pattern=r'^<<<<<<<[^\n]*\n(.*?)(?:^\|\|\|\|\|\|\|[^\n]*\n.*?)?^=======\s*\n(.*?)^>>>>>>>[^\n]*(?:\n|$)'
# Preserve main-side shared walking sprite implementation by default.
fixed,n=re.subn(pattern,lambda m:m.group(1),s,flags=re.M|re.S)
if re.search(r'^(<<<<<<<|=======|>>>>>>>|\|\|\|\|\|\|\|)',fixed,re.M): sys.exit('Unrecognized conflict; no changes made.')
if not n: sys.exit('No conflict markers found; no changes made.')
with tempfile.TemporaryDirectory() as d:
 t=Path(d)/'pixel-actors.mjs'; t.write_text(fixed); subprocess.run(['node','--check',str(t)],check=True)
b=Path(tempfile.mkdtemp(prefix='togetherwood-merge-backup-'))/'pixel-actors.js'; shutil.copy2(p,b); p.write_text(fixed)
print(f'Resolved {n} conflict(s). Backup: {b}. JavaScript syntax check passed. Review git diff before committing.')
