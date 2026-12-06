import json, math, subprocess, numpy as np, soundfile as sf, sys
from PIL import Image, ImageFilter
sys.path.insert(0,'/home/claude/work'); import cairo, gfx
W,H,FPS=1280,720,30
T=json.load(open('tl.json')); DUR=T['dur']
# fundo
s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); c=cairo.Context(s)
g=cairo.LinearGradient(0,0,0,H); g.add_color_stop_rgb(0,*gfx.hexc('#7cc8ff')); g.add_color_stop_rgb(1,*gfx.hexc('#dff3ff')); c.set_source(g); c.paint()
gfx.draw_cloud(c,220,120,0.7); gfx.draw_cloud(c,1050,90,0.6); gfx.draw_sun(c,1150,130,55,0.2)
c.move_to(0,520); c.curve_to(400,470,900,470,1280,520); c.line_to(1280,720); c.line_to(0,720); c.close_path(); c.set_source_rgb(*gfx.hexc('#8bd65e')); c.fill()
c.rectangle(0,620,W,100); c.set_source_rgb(*gfx.hexc('#76c74c')); c.fill()
for x,col in ((90,'#ff6fb5'),(250,'#ffd23f'),(1030,'#9b5de5'),(1200,'#ff4d5e')): gfx.draw_flower(c,x,675,0.55,0,col)
s.write_to_png('/tmp/bg.png'); BG=Image.open('/tmp/bg.png').convert('RGBA')
# sprites
def load(n,scale):
    im=Image.open('/home/claude/sprite2/'+n+'.png').convert('RGBA'); im=im.resize((round(im.width*scale),round(im.height*scale)),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,60,2))
    a=np.array(im); m=(a[...,0]>200)&(a[...,1]>190)&(a[...,2]<185)&(a[...,3]>200)
    cx=np.median(np.nonzero(m)[1]) if m.sum()>50 else im.width/2
    return im,cx
S2=480/385; S1=S2
cache={}
def spr(n):
    if n not in cache: cache[n]=load(n,S2)
    return cache[n]
MOUTH={'closed':'s2_05','A':'s2_00','O':'s2_01','E':'s2_02','U':'s2_03'}
v,sr=sf.read('voz_tl.wav'); hop=sr//FPS
env=np.array([np.sqrt(np.mean(v[i:i+hop]**2)) for i in range(0,len(v),hop)]); env=np.clip(env/np.percentile(env[env>0],90),0,1.2)
TXT=["Oi, amiguinho!","Eu sou o Juju Jacaré!","Sabe o que aconteceu hoje?","Eu acordei, olhei pela janela...","e tinha um passarinho cantando bem pertinho!","Aí eu fiquei pensando...","será que ele quer brincar?","Então eu cantei junto com ele: lá, lá, lá!","E sabe o que ele fez?","Cantou mais alto ainda!","Ha, ha, ha!","Agora a gente é amigo!","Tchau, tchau!"]
FULL={'s2_09','s2_11','s2_07'}
GMAP={'s1_17':'B3','s2_15':'B5','s2_17':'B1','s2_13':'C1','s2_16':'B0','s2_08':'B2','s2_10':'A3','s2_11':'B2','s2_09':'A4','s2_19':'B5','s2_07':'B3'}
import unicodedata
def visemes(txt):
    t=unicodedata.normalize('NFD',txt.lower()); t=''.join(ch for ch in t if unicodedata.category(ch)!='Mn')
    seq=[]; i=0
    while i<len(t):
        ch=t[i]
        if ch in 'a': seq.append(('A',1))
        elif ch in 'ei': seq.append(('E',1))
        elif ch=='o': seq.append(('O',1))
        elif ch=='u': seq.append(('U',1))
        elif ch in 'mbp': seq.append(('M',0.6))
        elif ch in 'fv': seq.append(('F',0.5))
        elif ch in 'sxjz' or t[i:i+2]=='ch': seq.append(('S',0.5))
        i+=1
    return seq
VIS={'A':'A3','O':'A0','E':'A0','U':'A0','M':'A2','F':'A2','S':'A0','closed':'A2'}
NF=int(DUR*FPS)+2; MOUTHF=['closed']*NF
for (st,d,g),txt in zip(T['tl'],TXT):
    f0=int(st*FPS); f1=int((st+d)*FPS)+1
    fr=[f for f in range(f0,min(f1,len(env))) if env[f]>0.12]
    seq=visemes(txt); tot=sum(w for _,w in seq)
    if not fr or not seq: continue
    cum=0; bounds=[]
    for v,w in seq: bounds.append((cum/tot,(cum+w)/tot,v)); cum+=w
    for k,f in enumerate(fr):
        p=(k+0.5)/len(fr)
        v=next(vv for a0,a1,vv in bounds if a0<=p<=a1)
        MOUTHF[max(0,f-1)]=v
# segura mínimo 2 quadros
for f in range(1,NF-1):
    if MOUTHF[f]!=MOUTHF[f-1] and MOUTHF[f]!=MOUTHF[f+1]: MOUTHF[f]=MOUTHF[f-1]
def gesture(t):
    for st,d,g in T['tl']:
        if not g: continue
        if g in FULL and st-0.05<=t<st+d+0.25: return g,t-st+0.05
        if st-0.05<=t<st+0.55: return g,t-st+0.05
        if st+d<=t<st+d+0.35: return g,t-st-d
    last=T['tl'][-1]
    if t>=last[0]: return last[2],t-last[0]
    return None,0
def frame(f):
    t=f/FPS; im=BG.copy(); e=env[f] if f<len(env) else 0
    bob=6*math.sin(2*math.pi*t*1.3); sc=1.0; x=640
    if t<2.3:
        n=['D0','D1','D2','D3','D4','D5'][int(t*10)%6]; x=-150+790*(t/2.3); bob=-abs(8*math.sin(t*10*math.pi/2))
    elif t<2.65: n='C1'
    else:
        g,gt=gesture(t)
        if g:
            n=GMAP.get(g,'B0'); sc=1+0.06*max(0,1-gt/0.15)
            if g=='s2_07': n=['B3','B4'][int(t*5)%2]
        else:
            n=VIS[MOUTHF[f] if f<len(MOUTHF) else 'closed']
            if (t%3.3)<0.13: n='A1' if n=='A2' else 'A4'
            bob-=e*5
    sp,cx=spr(n)
    if sc!=1: sp=sp.resize((round(sp.width*sc),round(sp.height*sc)),Image.BILINEAR); cx*=sc
    # sombra
    sh=Image.new('RGBA',(W,H),(0,0,0,0)); 
    from PIL import ImageDraw; ImageDraw.Draw(sh).ellipse((x-150,672,x+150,700),fill=(40,70,30,70)); im.alpha_composite(sh)
    im.alpha_composite(sp,(int(x-cx),int(690-sp.height+bob)))
    return im
if __name__=='__main__':
    if sys.argv[1]=='sample':
        ts=[float(a) for a in sys.argv[2:]]; ims=[frame(int(t*FPS)).convert('RGB').resize((427,240)) for t in ts]
        m=Image.new('RGB',(427*len(ims),240)); [m.paste(a,(i*427,0)) for i,a in enumerate(ims)]; m.save('/tmp/an.jpg')
    else:
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{H}','-r','30','-i','-','-i','voz_tl.wav','-i','bed.wav',
          '-filter_complex','[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0,volume=1.6[v];[2:a]volume=0.35[b];[v][b]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5[a]',
          '-map','0:v','-map','[a]','-c:v','libx264','-crf','19','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest',sys.argv[1]],stdin=subprocess.PIPE)
        for f in range(int(DUR*FPS)): p.stdin.write(frame(f).tobytes())
        p.stdin.close(); p.wait()
