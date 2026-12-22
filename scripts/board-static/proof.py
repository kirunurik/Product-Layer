import fitz
from PIL import Image
from itertools import combinations
doc=fitz.open('build/SD.pdf')
for base in range(0,len(doc),9):
 canvas=Image.new("RGB",(1230,705),"#505050")
 for n in range(base,min(base+9,len(doc))):
  p=doc[n];pix=p.get_pixmap(matrix=fitz.Matrix(.423,.423))
  canvas.paste(Image.frombytes("RGB",(pix.width,pix.height),pix.samples),((n%3)*410,((n-base)//3)*235))
  if n==1:continue
  lines=[(fitz.Rect(l['bbox']),''.join(s['text'] for s in l["spans"])) for b in p.get_text("dict",flags=0)['blocks'] if 'lines' in b for l in b['lines']]
  for (a,t),(b,u) in combinations(lines,2):
   c=a&b
   if c.width>4 and c.height>3.3:print('overlap',n+1,t[:22],u[:22],round(c.height,1))
  if any(a.x1>938 or a.y1>533 for a,t in lines):print('overflow',n+1)
 canvas.save('build/m%d.jpg'%(base//9),quality=90)
print(len(doc),'pages')
