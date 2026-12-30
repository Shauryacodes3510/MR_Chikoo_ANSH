import sys,glob,os
from PIL import Image,ImageDraw
out,cols=sys.argv[1],int(sys.argv[2]); fs=[f for g in sys.argv[3:] for f in sorted(glob.glob(g))]
w,h=300,650; rows=-(-len(fs)//cols); im=Image.new('RGB',(cols*(w+8),rows*(h+26)),'#888')
for i,f in enumerate(fs):
    x,y=(i%cols)*(w+8),(i//cols)*(h+26); im.paste(Image.open(f).resize((w,h)),(x,y+20)); ImageDraw.Draw(im).text((x+4,y+4),os.path.basename(f),fill='white')
im.save(out,quality=85); print(len(fs),im.size)
