import sys
from PIL import Image
L=sys.argv[2:];w,h=Image.open(L[0]).size;c=2 if w>h else 4;im=Image.new('RGB',(w*c,h*-(-len(L)//c)))
for i,f in enumerate(L): im.paste(Image.open(f),((i%c)*w,i//c*h))
im.save(sys.argv[1])
