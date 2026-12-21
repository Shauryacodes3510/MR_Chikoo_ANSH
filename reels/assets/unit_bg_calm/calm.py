import cv2, numpy as np
from PIL import Image, ImageFilter, ImageEnhance
# regions to paint out (fractions x0,y0,x1,y1): Chikoos, dogs, bus
BOX = {
 1: [(.03,.08,.30,.31), (.60,.69,.93,.95)],
 2: [(.70,.05,.97,.24), (.0,.66,.35,.92)],
 3: [(.66,.05,.88,.22), (.78,.0,1.0,.18), (.0,.66,.50,.92)],
 4: [(.0,.08,.36,.34), (.62,.60,1.0,.94)],
}
rows=[]
for n,boxes in BOX.items():
    im=cv2.imread(f'src_{n}.png'); h,w=im.shape[:2]
    m=np.zeros((h,w),np.uint8)
    for x0,y0,x1,y1 in boxes: cv2.ellipse(m,(int((x0+x1)/2*w),int((y0+y1)/2*h)),(int((x1-x0)/2*w),int((y1-y0)/2*h)),0,0,360,255,-1)
    small=cv2.resize(im,(w//12,h//12),interpolation=cv2.INTER_AREA); ms=cv2.dilate(cv2.resize(m,(w//12,h//12)),np.ones((2,2),np.uint8))
    inp=cv2.GaussianBlur(cv2.inpaint(small,ms,4,cv2.INPAINT_NS),(0,0),1.5)
    inp=cv2.resize(inp,(w,h),interpolation=cv2.INTER_CUBIC)
    mb=cv2.GaussianBlur(m,(0,0),w/60)[...,None]/255.0
    out=(im*(1-mb)+inp*mb).astype(np.uint8)
    pil=Image.fromarray(cv2.cvtColor(out,cv2.COLOR_BGR2RGB))
    pil=pil.filter(ImageFilter.GaussianBlur(w/150))
    pil=ImageEnhance.Color(pil).enhance(0.85); pil=ImageEnhance.Contrast(pil).enhance(0.82); pil=ImageEnhance.Brightness(pil).enhance(1.04)
    pil.save(f'calm_{n}.webp',quality=86)
    rows.append(pil.resize((260,int(pil.height*260/pil.width))))
sheet=Image.new('RGB',(260*4,rows[0].height),'white')
for i,r in enumerate(rows): sheet.paste(r,(260*i,0))
sheet.save('calm_sheet.jpg',quality=80)
