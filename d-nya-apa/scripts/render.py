"""D-nya Apa | 4:5 paper pop, 1148 frames. Python 3.10+."""
import argparse, math, os, shutil, subprocess, sys, tempfile
from pathlib import Path
from functools import lru_cache
import numpy as np
import cv2 as cv
from PIL import Image, ImageOps
cv.setNumThreads(2)
ASSETS=Path(__file__).resolve().parents[1]/"assets"
FPS=60
COUNT=1148
def ease(t,a,b):
    u=min(1.,max(0.,(t-a)/(b-a)))
    return u*u*(3.-2.*u)
def mix(x,y,t):
    return x+(y-x)*t
def key(t,*points):
    for (a,x),(b,y) in zip(points,points[1:]):
        if t<=b:return mix(x,y,ease(t,a,b))
    return points[-1][1]
def read(p):
    im=cv.imdecode(np.fromfile(str(p),np.uint8),cv.IMREAD_UNCHANGED)
    if im is None:raise ValueError(f"Gagal membaca {p}")
    return im
def bgra(im):
    return cv.cvtColor(im,cv.COLOR_BGR2BGRA) if im.shape[2]==3 else im.copy()
def resize(im,w,h):
    return cv.resize(im,(int(w),int(h)),interpolation=cv.INTER_AREA if w<im.shape[1] else cv.INTER_CUBIC)
def crop(im,w,h,focus):
    ih,iw=im.shape[:2]
    s=min(iw/w,ih/h);a,b=int(round(w*s)),int(round(h*s))
    x=round((iw-a)*focus[0]);y=round((ih-b)*focus[1])
    return resize(im[y:y+b,x:x+a],w,h)
def photo(p):
    with Image.open(p) as s:
        im=ImageOps.exif_transpose(s).convert('RGBA')
        im.thumbnail((2600,2600))
        return cv.cvtColor(np.array(im),cv.COLOR_RGBA2BGRA)
def paper(im):
    if im.shape[2]==3:return im
    a=im[:,:,3:4].astype(np.float32)/255
    return (im[:,:,:3]*a+np.float32([241,248,255])*(1-a)).astype(np.uint8)
def sticker(im,model):
    im=resize(im,420,548)
    if np.min(im[:,:,3])<64:
        m=im[:,:,3]
    else:
        model.setInput(cv.dnn.blobFromImage(im[:,:,:3],1/127.5,(192,192),(127.5,)*3,swapRB=True))
        m=cv.resize(model.forward()[0,1],(420,548),interpolation=cv.INTER_LINEAR)
        m=(m>.48).astype('uint8')*255
    k=cv.getStructuringElement(cv.MORPH_ELLIPSE,(15,15))
    m=cv.morphologyEx(m,cv.MORPH_CLOSE,k)
    contours,_=cv.findContours(m,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_SIMPLE)
    if not contours or max(cv.contourArea(c) for c in contours)<.085*m.size:return None
    m[:]=0;cv.drawContours(m,[max(contours,key=cv.contourArea)],-1,255,-1)
    m=cv.GaussianBlur(m,(11,11),2)
    core=cv.copyMakeBorder(m,14,14,14,14,cv.BORDER_CONSTANT)
    border=cv.dilate(core,cv.getStructuringElement(cv.MORPH_ELLIPSE,(23,23)))
    tex=cv.copyMakeBorder(im[:,:,:3],14,14,14,14,cv.BORDER_REPLICATE)
    a=core[:,:,None]/255.
    return np.dstack(((tex*a+255*(1-a)).astype('uint8'),border))
def mkcard(tex,i,caption):
    tile=np.full((800,600,4),255,np.uint8)
    tile[:,:,:3]=(248,252,255)
    tile[21:728,20:580,:3]=tex
    label=resize(caption,200,28)
    a=label[:,:,3:4]/255.
    tile[749:777,22:222,:3]=(label[:,:,:3]*a+tile[749:777,22:222,:3]*(1-a)).astype('uint8')
    for j in range(3):tile[750:766,518+22*j:534+22*j,:3]=(48,29,25) if j<=i else (208,201,198)
    return tile
def rectangle(x,y,w,h,deg=0):
    pts=np.float32([[-1,-1],[1,-1],[1,1],[-1,1]])*np.float32([w*.5,h*.5])
    t=math.radians(deg); c=math.cos(t);s=math.sin(t)
    return pts@np.float32([[c,s],[-s,c]])+np.float32([x,y])
def transform(src,dst):
    return cv.getPerspectiveTransform(np.float32(src),np.float32(dst))
def composite(out,im,quad,opacity=1.,shadow=0):
    if opacity<.003:return
    h,w=im.shape[:2]; H,W=out.shape[:2]
    pad=round(3*shadow+3)
    x,y,ww,hh=cv.boundingRect(np.float32(quad))
    l=max(0,x-pad);t=max(0,y-pad);r=min(W,x+ww+pad);b=min(H,y+hh+pad*2)
    if l>=r or t>=b or abs(cv.contourArea(np.float32(quad)))<4:return
    dst=out[t:b,l:r]
    mat=transform([[0,0],[w,0],[w,h],[0,h]],quad-np.float32([l,t]))
    layer=cv.warpPerspective(im,mat,(r-l,b-t),flags=cv.INTER_LINEAR)
    a=layer[:,:,3].astype(np.float32)*(opacity/255)
    if shadow>.1:
        # Compute soft shadow at quarter resolution
        sz=(max(1,(r-l)//4),max(1,(b-t)//4))
        m=cv.GaussianBlur(cv.resize(a,sz),(0,0),max(.4,shadow/4))
        m=cv.resize(m,(r-l,b-t))
        dy=max(1,round(shadow*1.2));m[dy:]=m[:-dy];m[:dy]=0
        cv.multiply(dst,cv.merge([1-m*.17,1-m*.21,1-m*.24]),dst,dtype=cv.CV_8U)
    cv.blendLinear(dst,np.ascontiguousarray(layer[:,:,:3]),1-a,a,dst=dst)
class Album:
    def __init__(self,paths,focus,w,plain=False):
        self.W=w;self.H=w*5//4;self.s=w/432
        self.art={p.stem:read(p) for p in ASSETS.glob('*.png')}
        self.pics=[photo(p) for p in paths]
        self.cards=[];self.cuts=[];self.squares=[]
        net=None if plain else cv.dnn.readNetFromONNX(str(ASSETS/'human.onnx'))
        for i,(im,fc) in enumerate(zip(self.pics,focus)):
            tex=crop(im,560,707,fc)
            card=mkcard(paper(tex),i,self.art[str(i+1)])
            self.cards.append(card)
            st=None if plain else sticker(tex,net)
            self.cuts.append(st if st is not None else card)
            if st is None and not plain:print('Kartu tanpa potongan untuk foto',i+1,flush=True)
            self.squares.append(paper(crop(im,840,840,fc)))
        self.screen=np.float32([[125,391],[795,293],[887,985],[198,1061]])/2.5
        self.cream=self.background([227,242,252],[245,253,255])
        self.blue=self.background([240,216,179],[255,243,221])
        v=cv.VideoCapture(str(ASSETS/'illustrations.mp4'))
        if not v.isOpened():raise RuntimeError('Video ilustrasi tidak terbaca')
        self.v=v;self.last=-1
        self.opening=self.plate(0)
        self.sky=self.opening.copy()
        cv.fillConvexPoly(self.sky,np.int32(np.array([[64,171],[333,125],[348,196],[73,243]])*self.s),tuple(int(x) for x in self.sky[2,2]))
        # Rebuild the sun behind the moving title.
        for j in range(36):
            a=j*math.pi/18
            def pt(r):return (round((285+math.cos(a)*r)*self.s),round((226+math.sin(a)*r)*self.s))
            if pt(92)[1]<round(180*self.s):
                cv.line(self.sky,pt(82),pt(95),(95,227,250),max(1,int(5*self.s)),cv.LINE_AA)
        y,x=np.ogrid[:self.H,:self.W]
        sun=((x-285*self.s)**2+(y-226*self.s)**2<(74*self.s)**2)&(y<(248*self.s-.16*x))
        self.sky[sun]=(95,227,250)
        self.endray=self.plate(559)
        self.printing=self.plate(560)
        self.printbg=self.printing.copy()
        self.printbg[:,int(self.s*65):int(self.s*360)]=cv.resize(self.printing[:,int(self.s*45):int(self.s*56)],(int(self.s*360)-int(self.s*65),self.H))
        self.screenPic=bgra(self.squares[0])
        self.hud=resize(self.art['hud'],840,840)
        self.plainCam=self.art['camera']
        self.staticCam=self.camera(1,0,1,1)
    def plate(self,n):
        if n!=self.last+1:self.v.set(cv.CAP_PROP_POS_FRAMES,n)
        ok,im=self.v.read();self.last=n
        if not ok:raise ValueError('Frame ilustrasi hilang '+str(n))
        return im if self.W==1080 else resize(im,self.W,self.H)
    def background(self,edge,mid):
        y,x=np.ogrid[-1:1:complex(self.H),-1:1:complex(self.W)]
        m=np.clip(1-np.sqrt(.52*x*x+.6*y*y),0,1)[:,:,None]
        b=(np.array(edge)*(1-m)+np.array(mid)*m).astype('uint8')
        dots=np.zeros((self.H,self.W),np.uint8)
        for yy in range(5,540,10):
            for xx in range(5,432,10):
                cv.circle(dots,(round(xx*self.s),round(yy*self.s)),max(1,round(self.s*.52)),24,-1,cv.LINE_AA)
        return (b.astype(np.float32)*(1-dots[:,:,None].astype(np.float32)/255)).astype('uint8')
    def put(self,out,item,x,y,w,h=None,a=0,op=1,sh=0):
        if op<.003 or w<.4:return
        im=self.art[item] if isinstance(item,str) else item
        if h is None:h=w*im.shape[0]/im.shape[1]
        composite(out,im,rectangle(x,y,w,h,a)*self.s,op,sh*self.s)
    def camera(self,z,angle,opacity,hud,turn=0):
        center=np.float32([202,271])
        mat=cv.getRotationMatrix2D(tuple(map(float,center)),-angle,z)
        mat[:,2]+=np.float64([14,-1])*min(1.,(z-1)*3)
        mat[:,2]*=self.s;mat[:,:2]*=self.s/2.5
        out=cv.warpAffine(self.plainCam,mat,(self.W,self.H),borderMode=cv.BORDER_REPLICATE)
        q=cv.transform((self.screen*2.5)[None],mat)[0]
        tile=bgra(cv.resize(self.blue,(840,840)))
        # The first print settles into the viewfinder before the HUD returns.
        if opacity<.999 or turn:
            u=.73+.27*opacity
            canvas=tile[:,:,:3].copy()
            composite(canvas,self.screenPic,rectangle(420,420,u*840,u*840,turn),1,6)
            tile=bgra(canvas)
        else:tile=self.screenPic.copy()
        if hud>0:
            a=self.hud[:,:,3:4].astype('float32')*(hud/255)
            tile[:,:,:3]=(tile[:,:,:3]*(1-a)+self.hud[:,:,:3]*a).astype('uint8')
        composite(out,tile,q)
        return out
    def intro(self,f):
        z=key(f,(0,1),(9,1.05),(16,1.35),(26,1.68))
        o=self.camera(z,(z-1)*11,1,1)
        if f>=13:
            r=key(f,(12,15),(15,68),(19,207),(23,342),(26,467))
            mask=np.zeros(o.shape[:2],np.uint8)
            cv.circle(mask,(round(99*self.s),round(194*self.s)),round(r*self.s),255,-1,cv.LINE_AA)
            cv.copyTo(self.sky,mask,o)
        u=key(f,(0,0),(5,1.06),(10,1),(15,1.11),(25,1.20))
        y=key(f,(0,401),(7,364),(13,361),(19,307),(26,181))
        self.put(o,'adakah',206,y,u*222,u*53,-10,1,.55)
        return o
    def pair(self,f):
        v=ease(f,646,678)
        o=cv.addWeighted(self.cream,1-v,self.printbg,v,0)
        if f<594:
            alpha=ease(f,584,594)
            o=cv.addWeighted(self.endray,1-alpha,o,alpha,0)
        if f>=648:
            s=ease(f,648,672)
            self.put(o,'datang',211,181-55*s,169*s,37*s,0,1,1)
            cv.line(o,(int((213-122*s)*self.s),int(177*self.s)),(int((213+122*s)*self.s),int(185*self.s)),(51,39,32),max(1,round(10*s*self.s)),cv.LINE_AA)
            if f>669:o=cv.addWeighted(o,1-ease(f,669,674),self.printing,ease(f,669,674),0)
        for i in range(2):
            if i==1 and f<618:continue
            if i==0:
                w=key(f,(585,7),(588,110),(594,213),(607,198),(628,169),(649,179),(674,190))
                x=key(f,(585,229),(595,158),(627,116),(644,108),(652,80),(674,-162))
                y=key(f,(585,329),(596,254),(632,275),(674,313))
                a=key(f,(585,0),(588,-16),(596,-2),(637,-9),(674,-22))
            else:
                w=key(f,(618,2),(626,189),(636,175),(674,190))
                x=key(f,(618,258),(627,301),(646,310),(652,347),(674,594))
                y=key(f,(618,326),(628,274),(674,321))
                a=key(f,(618,28),(630,1),(648,7),(674,22))
            self.put(o,self.cards[i],x,y,w,w*1.36,a,1,5)
            u=key(f,(592+31*i,0),(597+31*i,1.10),(601+31*i,1),(645,1),(656,0))
            self.put(o,'lagi',x+w*.7*math.sin(math.radians(a)),y-w*.739,112*min(1.1,u*1.8),48*min(1.1,u*1.8),a-2,u,1)
        return o
    def hero(self,f):
        o=self.blue.copy()
        if f<756:
            start=np.float32([[184,32],[206,121],[238,422],[226,522]])
            mid=np.float32([[74,60],[298,97],[332,442],[112,508]])
            end=rectangle(218,270,285,383,-5)
            q=mix(start,mid,math.sin(min(1,(f-744)/6)*1.571)) if f<=750 else mix(mid,end,ease(f,750,756))
            composite(o,self.cards[2],q*self.s,1,4*self.s)
        else:
            w=key(f,(756,285),(780,291),(802,283),(817,218),(823,175))
            self.put(o,self.cards[2],216,270,w,w*1.34,key(f,(756,-5),(779,-7),(812,0),(823,1)),1,5)
        if f<815:
            u=key(f,(746,0),(754,1.08),(759,1),(794,1),(803,0))
            self.put(o,'baru',192,428,205*u,61*u,-8,1,1)
            u=key(f,(755,0),(760,1.12),(765,1),(796,1),(805,0))
            self.put(o,'new',302,102,115*u,88*u,10,1,1.2)
            for j,(x,y) in enumerate([(58,172),(389,360)]):
                self.put(o,'star',x,y,(29+6*math.sin(.23*f+j*2))*u)
            self.put(o,'count',222,493,56,17,0,ease(f,747,756)*(1-ease(f,794,811)))
        return o
    def dance(self,f,o):
        st=ease(f,814,829)
        ret=ease(f,977,992)
        k=(f-820)*math.pi/34
        a0=math.sin(k); a1=math.cos(k)
        for i in (0,1,2):
            side=(-1,1,0)[i]
            x=216+side*(110+6*a0)-7*a1
            y=(291 if i==0 else 300 if i==1 else 311) + (side*19*a0-8*a1)
            a=side*9+6*a0+3*math.sin(2*k+i)
            w=(141,143,171)[i]
            if i==2:
                x=mix(211,x,st);y=mix(278,y,st);w=mix(211,w,st)
                a=mix(0,a,st)
            else:
                x=mix(216,x,st);w*=st
            if f>=977:
                t=math.sin((f-985)*.12)
                x=mix(x,[104+9*t,325+7*t,212+8*t][i],ret)
                y=mix(y,[269-12*t,270+10*t,278-6*t][i],ret)
                a=mix(a,[-10+t*5,11+t*5,t*6][i],ret)
                w=mix(w,[134,135,146][i],ret)
            if w<.5:continue
            if ret<1:self.put(o,self.cuts[i],x,y,w,w*(1.43 if i==2 else (1.24 if i==0 else 1.37)),a,ease(f,814,819)*(1-ret),4)
            if ret>0:self.put(o,self.cards[i],x,y,w,w*1.33,a,ret,4)
        for start,stop,art,x,y,w,h,ang in [
                (811,852,'goyang',216,119,278,86,5),(846,882,'asik',226,99,131,53,-9),
                (878,913,'asik2',202,109,130,50,6),(906,959,'goyang',215,107,269,84,-3),
                (943,983,'dangdut',225,389,294,63,-5),(978,1063,'terbaru',214,381,217,67,-10)]:
            if start<=f<stop:
                u=key(f,(start,0),(start+9,1.1),(start+16,1),(stop-11,1),(stop,0))
                if art=='terbaru':w*=1+.08*math.sin(k)
                z=min(1.25,u*1.6) if f>stop-11 else u
                self.put(o,art,x+8*a0,y+6*a1,z*w,z*h,ang+4*a0,min(1,u*1.22) if f<start+11 else u,1)
        if f>977:
            for j,(x,y) in enumerate([(97,148),(352,187),(156,116)]):
                self.put(o,'star',x,y,(18+6*math.sin(.2*f+2*j))*ease(f,978+j*4,986+j*4)*(1-ease(f,1052,1061)))
        return o
    def outro(self,f):
        u=ease(f,1060,1075);v=ease(f,1073,1097)
        z=key(f,(1060,2.29),(1076,2),(1084,1.65),(1096,1.28),(1114,1.06),(1140,1),(1147,1))
        if f>=1140:return self.staticCam.copy()
        if f<1073:o=self.blue.copy()
        else:
            o=self.camera(z,key(f,(1073,7),(1099,4),(1125,0)),ease(f,1093,1108),ease(f,1097,1107),-9*(1-ease(f,1094,1108)))
            if f<1078:o=cv.addWeighted(self.blue,1-ease(f,1073,1078),o,ease(f,1073,1078),0)
        def front():
            flip=key(f,(1060,0),(1076,.5),(1096,1))
            width=abs(math.cos(math.pi*flip))*mix(134,280,flip)
            h=mix(179,270,flip)
            x=mix(103,195,flip);y=mix(266,269,flip)
            a=mix(-10,8,u)-19*v
            quad=rectangle(x,y,max(1,width),h,a)
            s=math.sin(math.pi*flip)*28
            quad[:,1]+=np.float32([-s,s,-s,s])
            pic=self.cards[0] if flip<.5 else self.screenPic
            composite(o,pic,quad*self.s,1-ease(f,1090,1098),self.s*3)
        if f<=1076:front()
        for i in (1,2):
            x=mix(330 if i==1 else 212,292 if i==1 else 220,u)
            w=mix(134 if i==1 else 146,208,u)
            a=mix(14 if i==1 else 6,24 if i==1 else 20,u)
            self.put(o,self.cards[i],x,268,w,w*mix(1.33,1,u),a,1-ease(f,1082,1094),4)
        if f>1076:front()
        self.put(o,'terbaru',214,381,204,61,-10,1-ease(f,1053,1064))
        return o
    def frame(self,f):
        if f<26:return self.intro(f)
        if f<586:return self.plate(f-26)
        if f<674:return self.pair(f)
        if f<744:return self.plate(560+f-674)
        if f<814:return self.hero(f)
        if f>=1060:return self.outro(f)
        if f<823:
            o=self.hero(f)
            # The card ends behind the sticker without a hard cut.
            a=ease(f,818,823)
            o=cv.addWeighted(o,1-a,self.blue,a,0)
        else:
            a=ease(f,825,875)-ease(f,966,1043)
            o=cv.addWeighted(self.blue,1-a,self.cream,a,0)
        return self.dance(f,o)
from math import sin,cos,pi,exp,radians
def hit(f,*beats):
    return max(exp(-((f-b)/(3.7 if f<b else 7.1))**2) for b in beats)
def mov(x,y,w,h,theta,pan,lift,zoom,roll,yaw,pitch=0):
    # Project each paper plane once through the virtual camera.
    corners=rectangle(0,0,w,h,0)
    u,v=corners.T.copy()
    u1=u*cos(radians(yaw));z=-u*sin(radians(yaw))+v*sin(radians(pitch))
    v1=v*cos(radians(pitch))
    c,s=cos(radians(theta)),sin(radians(theta))
    a=(x-216+u1*c-v1*s);b=(y-270+u1*s+v1*c)
    c,s=cos(radians(roll)),sin(radians(roll))
    m=zoom*920/(920-z)
    return np.float32(np.column_stack((216+pan+(a*c-b*s)*m,270+lift+(a*s+b*c)*m)))
class MotionAlbum(Album):
    def card(self,o,i,x,y,w,a,pan,lift,z,roll,yaw,pitch=0):
        q=mov(x,y,w,w*4/3,a,pan,lift,z,roll,yaw,pitch)
        composite(o,self.cuts[i] if getattr(self, "cutout_scene", False) else self.cards[i],q*self.s,1,4.1*self.s)
        return q
    def pair(self,f):
        v=ease(f,646,678)
        o=cv.addWeighted(self.cream,1-v,self.printbg,v,0)
        if f<594:
            alpha=ease(f,584,594);o=cv.addWeighted(self.endray,1-alpha,o,alpha,0)
        if f>=648:
            s=ease(f,648,672)
            self.put(o,'datang',211,181-55*s,169*s,37*s,0,1,1)
            cv.line(o,(int((213-122*s)*self.s),int(177*self.s)),(int((213+122*s)*self.s),int(185*self.s)),(51,39,32),max(1,round(10*s*self.s)),cv.LINE_AA)
            if f>669:o=cv.addWeighted(o,1-ease(f,669,674),self.printing,ease(f,669,674),0)
        z=key(f,(585,.86),(596,1.17),(613,1.05),(625,.965),(639,1.015),(649,1.06),(670,1.16))
        pan=key(f,(585,16),(599,41),(617,19),(629,-6),(645,4),(670,0))
        roll=3.8*sin((f-605)*pi/34)
        for i in range(2):
            if f<618 and i: continue
            j=1 if i else -1
            phase=(f-589-6*i)*pi/25
            x=216+j*(94+5*sin(phase)+218*ease(f,649,674))
            if not i:x+=key(f,(585,43),(596,20),(618,0))
            else:x+=83*(1-ease(f,618,630))
            y=273+10*sin(phase)+46*(1-ease(f,585+i*33,598+i*33))+34*ease(f,649,674)
            a=j*(7+3*sin(phase)+16*ease(f,649,674))
            w=key(f,(585+i*33,9),(594+i*33,196),(609+i*33,172),(648,174),(674,181))
            if not i:w+=12*(1-ease(f,602,621))
            a+=j*16*(1-ease(f,585+33*i,597+33*i))
            q=self.card(o,i,x,y,w,a,pan,-6*cos(phase),z,roll,8*sin(phase)+j*19*(1-ease(f,585+33*i,600+33*i)),7*cos(phase))
            u=key(f,(592+31*i,0),(597+31*i,1.10),(602+31*i,1),(645,1),(656,0))
            m=(q[0]+q[1])/2
            self.put(o,'lagi',m[0],m[1]-14,111*min(1.1,u*1.7)*z,48*min(1.1,u*1.7)*z,a+roll-2,min(1,u),1)
        return o
    def hero(self,f):
        if f<756:return super().hero(f)
        o=self.blue.copy()
        k=(f-756)*pi/31.5
        pulse=hit(f,781,798)
        z=1+(.055*sin(k)+.062*pulse)*(1-ease(f,800,814))
        drift=1-ease(f,800,814)
        self.card(o,2,218,270,285,-5*drift,10*sin(k)*drift,(-9*sin(k)-8*pulse)*drift,z,-4*sin(k)*drift,10*sin(k)*drift,-6*sin(k)*drift)
        if f<814:
            u=key(f,(754,1.08),(759,1),(794,1),(803,0))
            self.put(o,'baru',192+13*sin(k),428+7*cos(k),205*u*z,61*u*z,-8-4*sin(k),1,1)
            u=key(f,(755,0),(760,1.12),(765,1),(796,1),(805,0))
            self.put(o,'new',315-10*sin(k),99-9*cos(k),115*u,88*u,10+8*sin(k),1,1.2)
            for j,(x,y) in enumerate([(48,172),(389,360)]):
                self.put(o,'star',x,y,(29+6*sin(.23*f+j*2))*u)
            self.put(o,'count',222,500,56,17,0,ease(f,747,756)*(1-ease(f,794,811)))
        return o
    def dance(self,f,o):
        k=(f-814)*pi/32.6
        pulse=hit(f,829,847,879,910,928,944,961,977,1009,1043)
        join=ease(f,814,832);end=ease(f,1043,1060)
        pan=12*sin(k)*(1-end)*join
        roll=4.7*sin(k-.45)*(1-end)*join
        lift=(-10*pulse+5*cos(k))*(1-end)*join
        z=mix(1.015+.052*sin(k+.4)+.074*pulse,1,end)
        for i,j in [(0,-1),(1,1),(2,0)]:
            q=k-j*.62
            if i==2:
                x=mix(218,216+6*sin(q),join);y=mix(270,293+10*cos(q),join)
                a=mix(0,4.6*sin(q+.6),join)
                w=mix(285,161+8*sin(q-.3),join)
                a=mix(a,6,end);x=mix(x,212,end);y=mix(y,268,end);w=mix(w,146,end)
            else:
                e=ease(f,814+2*i,828+2*i)
                x=216+j*(111+6*cos(q)+130*(1-e))
                y=283+18*j*sin(q)+45*(1-e)
                a=j*(10+15*(1-e))+4.3*sin(q)
                w=key(f,(814+i*2,38),(827+i*2,151),(836+i*2,139),(1060,139))
                x=mix(x,[103,330][i],end);y=mix(y,268,end);a=mix(a,[-10,14][i],end);w=mix(w,134,end)
            self.card(o,i,x,y,w,a,pan,lift,z,roll,(1-end)*11*sin(q)*join,6*cos(q)*(1-end)*join)
        for start,stop,art,x,y,w,h,ang in [(811,852,'goyang',216,103,272,83,4),(846,882,'asik',226,99,131,53,-9),(878,913,'asik2',202,109,130,50,6),(906,959,'goyang',215,100,267,83,-3),(943,983,'dangdut',225,392,294,63,-5),(978,1063,'terbaru',214,381,217,67,-10)]:
            if start<=f<stop:
                u=key(f,(start,0),(start+9,1.1),(start+16,1),(stop-11,1),(stop,0))
                size=min(1.18,u*1.6) if f>stop-11 else u
                self.put(o,art,x+8*sin(k),y+6*cos(k),size*w,size*h,ang+4*sin(k),min(1,u*1.22) if f<start+11 else u,1)
        for j,(x,y) in enumerate([(54,166),(378,395),(349,146),(89,424)]):
            self.put(o,'star',x,y,(17+7*sin(2*k+j*1.7))*join*(1-end),a=18*cos(k))
        return o
    def outro(self,f):
        if f<1074:
            o=self.blue.copy()
        else:
            z=key(f,(1074,2.14),(1087,1.57),(1100,1.21),(1120,1.048),(1148,1))
            ang=key(f,(1074,7),(1098,4),(1129,-.65),(1148,0))
            mat=cv.getRotationMatrix2D((202.,271.),-ang,z)
            mat[:,2]+=np.float64([14,-1])*min(1.,(z-1)*3)
            mat[:,2]*=self.s
            mat[:,:2]*=self.s/2.5
            o=cv.warpAffine(self.plainCam,mat,(self.W,self.H),borderMode=cv.BORDER_REPLICATE)
            q=cv.transform((self.screen*2.5)[None],mat)[0]
            composite(o,bgra(self.blue),q)
            if f<1080:o=cv.addWeighted(o,ease(f,1074,1080),self.blue,1-ease(f,1074,1080),0)
        u=ease(f,1060,1075)
        v=ease(f,1076,1106)
        flip=ease(f,1060,1093)
        x=mix(103,213,flip);y=mix(268,270,flip)
        quad=rectangle(x,y,max(1,abs(cos(pi*flip))*mix(134,266,flip)),mix(179,268,flip),mix(-10,6,u)-19*v)
        quad[:,1]+=np.float32([-1,1,-1,1])*sin(pi*flip)*22
        if f<=1076:composite(o,self.cards[0],quad*self.s,1,3*self.s)
        for i in (1,2):
            x=mix(330 if i==1 else 212,292 if i==1 else 220,u)
            w=mix(134 if i==1 else 146,208,u)
            a=mix(14 if i==1 else 6,24 if i==1 else 20,u)
            self.put(o,self.cards[i],x,268,w,w*mix(1.33,1,u),a,1-ease(f,1082,1094),4)
        if f>1076:
            a=ease(f,1089,1107)
            dest=mix(quad*self.s,q,a)
            composite(o,self.screenPic,dest,1,(1-a)*self.s*3)
            if f>1099:composite(o,self.hud,q,ease(f,1099,1110))
        self.put(o,'terbaru',214,381,204,61,-10,1-ease(f,1053,1064))
        return o
    def frame(self,f):
        if 814<=f<1060:
            a=ease(f,825,875)-ease(f,966,1043)
            self.cutout_scene = f < 983
            try:
                return self.dance(f,cv.addWeighted(self.blue,1-a,self.cream,a,0))
            finally:
                self.cutout_scene = False
        return super().frame(f)

def pair(s):
    try:x,y=map(float,s.split(','))
    except ValueError:raise argparse.ArgumentTypeError("Pakai format x,y misalnya 0.5,0.2")
    if not (0<=x<=1 and 0<=y<=1):raise argparse.ArgumentTypeError("Rentang titik fokus 0 sampai 1")
    return (x,y)
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('photos',nargs='+',type=Path)
    ap.add_argument('-o','--output',type=Path,required=True)
    ap.add_argument('--audio',type=Path)
    mode=ap.add_mutually_exclusive_group()
    mode.add_argument('--cards',action='store_true',help='Gerak kamera dan bingkai penuh (bawaan)')
    mode.add_argument('--stickers',action='store_true',help='Potong latar selama bagian Goyang')
    ap.add_argument('--focus',type=pair,action='append',help='Titik crop x,y, diulang untuk tiap foto')
    ap.add_argument('--width',type=int,choices=[432,720,1080],default=1080)
    ap.add_argument('--check',action='store_true',help='Simpan lembar pratinjau JPG')
    ap.add_argument('--replace',action='store_true')
    args=ap.parse_args()
    if len(args.photos)>3:ap.error("Pilih maksimal tiga foto")
    out=args.output.resolve()
    audio=args.audio or ASSETS/'music.m4a'
    if out.suffix.lower() not in (['.jpg','.jpeg'] if args.check else ['.mp4']):ap.error('Keluaran harus JPG untuk --check atau MP4 untuk video')
    if out.exists() and not args.replace:ap.error("File sudah ada, ganti nama atau pakai --replace")
    if out in [p.resolve() for p in [audio,*args.photos]] or ASSETS in out.parents:ap.error('Jangan timpa bahan sumber')
    if not args.check and (not shutil.which('ffmpeg') or not shutil.which('ffprobe')):ap.error("Perlu FFmpeg dan FFprobe di PATH")
    for p in [*args.photos,audio]:
        if not p.is_file():ap.error(f'File tidak ada {p}')
    paths=(args.photos*3)[:3]
    focus=((args.focus or [])+[(.5,.22)]*3)[:3]
    album=MotionAlbum(paths,focus,432 if args.check else args.width,not args.stickers)
    out.parent.mkdir(parents=True,exist_ok=True)
    if args.check:
        frames=[0,19,67,172,308,425,521,576,608,636,695,721,752,780,833,860,892,929,964,1010,1050,1072,1095,1147]
        thumbs=[resize(album.frame(f),224,280) for f in frames]
        sheet=np.vstack([np.hstack(thumbs[i:i+6]) for i in range(0,24,6)])
        cv.imencode('.jpg',sheet,[cv.IMWRITE_JPEG_QUALITY,94])[1].tofile(str(out));print(out);return
    with tempfile.TemporaryDirectory(prefix='dnya-',dir=out.parent) as tmp:
        dest=Path(tmp)/'export.mp4'
        if args.audio:
            converted=Path(tmp)/'input.m4a'
            extra=['ffmpeg','-loglevel','error','-nostdin','-i',str(audio.resolve()),'-map','0:a:0','-vn','-af','apad','-ac','2','-ar','48000','-t',str(COUNT/FPS),'-c:a','aac','-b:a','192k',str(converted)]
            subprocess.run(extra,check=True)
            audio=converted
        cmd=['ffmpeg','-loglevel','error','-nostdin','-f','rawvideo','-pix_fmt','bgr24','-video_size',f'{album.W}x{album.H}','-framerate','60','-i','pipe:0','-i',str(audio.resolve()),'-map','0:v:0','-map','1:a:0','-filter_threads','2','-vf','scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-codec:v','libx264','-threads','4','-crf','16','-preset','veryfast','-c:a','copy','-t',str(COUNT/FPS),'-movflags','+faststart',str(dest)]
        proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
        try:
            for f in range(COUNT):
                im=album.frame(f)
                proc.stdin.write(memoryview(np.ascontiguousarray(im)))
                if f%120==0:print(f'{f}/{COUNT}',flush=True)
        finally:
            proc.stdin.close()
            proc.wait()
            album.v.release()
        if proc.returncode:raise RuntimeError('FFmpeg tidak selesai')
        frames=subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','csv=p=0',str(dest)]).strip()
        if int(frames)!=COUNT:raise RuntimeError(f'Jumlah frame keliru {frames}')
        os.replace(dest,out)
    print(out,flush=True)
if __name__=='__main__':main()

