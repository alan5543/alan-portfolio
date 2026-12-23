# a basketball skin: colour and relief, wrapped round a ball (longitude x latitude)
import numpy as np; from PIL import Image, ImageDraw, ImageFilter
W,H=2048,1024; T=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../src/t/')
lon=(np.arange(W)+.5)/W*2*np.pi; lat=np.pi/2-(np.arange(H)+.5)/H*np.pi; lon,lat=np.meshgrid(lon,lat)
x=-np.cos(lon)*np.cos(lat); y=np.sin(lat); z=np.sin(lon)*np.cos(lat)
side=np.degrees(np.arccos(np.clip(np.abs(x),0,1))); ang=np.arctan2(y,z); loop=np.radians(np.abs(side-(47+7*np.cos(2*ang))))
d=np.minimum(np.minimum(np.abs(np.arcsin(np.clip(x,-1,1))),np.abs(np.arcsin(y))),loop)   # angle to the nearest seam
w=.021; seam=np.clip((w-d)/.006+.5,0,1); lip=np.exp(-((d-w-.012)/.012)**2)
k=2; im=Image.new('L',(W*k,H*k),0); g=ImageDraw.Draw(im); n=15000; i=np.arange(n)+.5; ph=np.arccos(1-2*i/n); th=(np.pi*(1+5**.5)*i)%(2*np.pi); r=.0105
for a,b in zip(ph,th):
    s=max(.05,np.sin(a)); cx=b/2/np.pi*W*k; cy=a/np.pi*H*k; rx=r/s/2/np.pi*W*k; ry=r/np.pi*H*k
    for o in (0,W*k,-W*k): g.ellipse([cx+o-rx,cy-ry,cx+o+rx,cy+ry],fill=255)
peb=np.asarray(im.filter(ImageFilter.GaussianBlur(3)).resize((W,H),Image.LANCZOS)).astype(float)/255
rng=np.random.default_rng(4); cl=np.asarray(Image.fromarray((rng.random((16,32))*255).astype('uint8')).resize((W,H),Image.BICUBIC)).astype(float)/255-.5
base=np.array([201,96,38.]); col=base*(1+.07*cl[...,None])*(.9+.12*peb[...,None]); col=col*(1-seam[...,None])+np.array([24,20,19.])*seam[...,None]
Image.fromarray(np.clip(col,0,255).astype('uint8')).save(T+'ball.webp',quality=86,method=6)
b=(.55+.3*peb+.1*lip)*(1-seam)+.12*seam; Image.fromarray((np.clip(b,0,1)*255).astype('uint8')).save(T+'ballb.webp',quality=88,method=6)
