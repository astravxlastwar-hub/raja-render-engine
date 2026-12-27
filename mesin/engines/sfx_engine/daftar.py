#!/usr/bin/env python3
"""Daftarkan SFX ke database/sfx. Pakai:
  daftar.py impor <status.json ElevenLabs> <peta.json>   unduh semua hasil generate lalu daftarkan
  daftar.py file <id> <file> --nama .. --kategori .. --tag a,b [--prompt ..] [--loop]   daftarkan satu file yang sudah ada
Peta: [{"awal":"awal prompt","id":"..","nama":"..","kategori":"..","tag":[..],"loop":bool,"pecah":bool}]"""
import json,sys,os,subprocess,hashlib,argparse,datetime,tempfile
import numpy as np
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..')); DB=f'{R}/database/sfx'; IX=f'{DB}/index.json'
def load(): return json.load(open(IX)) if os.path.exists(IX) else {'versi':1,'sfx':[]}
def dec(f): 
    p=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar','44100','-'],capture_output=True); assert p.returncode==0,p.stderr[-300:]; return np.frombuffer(p.stdout,np.float32).reshape(-1,2).copy()
def enc(x,f,br='160k'): p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar','44100','-i','-','-b:a',br,f],input=x.astype(np.float32).tobytes(),capture_output=True); assert p.returncode==0,p.stderr[-300:]
def env(x,ms=8): n=int(44.1*ms); m=np.abs(x).max(1); return np.convolve(m,np.ones(n)/n,'same')
def trim(x,th=.012,pre=.015,post=.12):
    e=env(x); pk=e.max() or 1; i=np.flatnonzero(e>pk*th*2.2); 
    if not len(i): return x
    a=max(0,i[0]-int(pre*44100)); b=min(len(x),i[-1]+int(post*44100)); y=x[a:b].copy(); n=min(len(y)//4,int(.03*44100)); y[-n:]*=np.linspace(1,0,n)[:,None]; m=min(len(y)//8,90); y[:m]*=np.linspace(0,1,m)[:,None]; return y
def norm(x,loop):
    if loop: r=np.sqrt((x**2).mean()) or 1; y=x*(.07/r); pk=np.abs(y).max(); return y*min(1,.9/pk)
    pk=np.abs(x).max() or 1; return x*(.8/pk)
def steps(x):
    e=env(x,14); th=e.max()*.22; out=[]; i=0; N=len(x)
    while i<N:
        if e[i]>th:
            j=i; q=0
            while j<N and q<int(.13*44100): q=q+1 if e[j]<th*.35 else 0; j+=1
            out.append(x[max(0,i-900):min(N,j)]); i=j+int(.08*44100)
        else: i+=1
    if len(out)<3: # langkah saling menyambung (mis. rumput): potong di puncak terkeras
        p=env(x,60).copy(); out=[]
        for _ in range(4):
            i=int(p.argmax()); out.append((i,x[max(0,i-5200):i+9500].copy())); p[max(0,i-19000):i+19000]=0
        out=[q for _,q in sorted(out,key=lambda z:z[0])]
        for q in out: n=1200; q[:n]*=np.linspace(0,1,n)[:,None]; q[-4000:]*=np.linspace(1,0,4000)[:,None]
        return out
    return [trim(s,.02,.01,.05) for s in out if len(s)>1800]
def reg(d,id,x,meta,loop):
    f=f'{id}.mp3'; enc(x,f'{DB}/{f}','192k' if loop else '160k'); e={'id':id,**meta,'file':f'database/sfx/{f}','durasi':round(len(x)/44100,3),'format':'mp3 44.1 kHz stereo','loop':loop,'sidik':hashlib.md5(open(f'{DB}/{f}','rb').read()).hexdigest()[:12],'dibuat':datetime.date.today().isoformat(),'dipakai':0}
    d['sfx']=[q for q in d['sfx'] if q['id']!=id]+[e]; print(f"  {id:22s} {e['durasi']:6.2f} dtk  {meta['kategori']}")
def main():
    os.makedirs(DB,exist_ok=True); d=load(); m=sys.argv[1]
    if m=='impor':
        S=json.load(open(sys.argv[2])); P=json.load(open(sys.argv[3])); url={q['generation_id']:q['download_url'] for q in S['generation_links']}; setg={q['generation_id']:{s['label']:s['value'] for s in q.get('settings',[])} for q in S.get('media',[])}
        for g in S['generations']:
            p=g.get('prompt'); 
            if not p: continue
            k=[q for q in P if p.startswith(q['awal'])]
            if not k: print('  tanpa peta:',p); continue
            k=k[0]; t=tempfile.mktemp('.mp3'); r=subprocess.run(['curl','-sSf','-m','60','-o',t,url[g['id']]],capture_output=True,text=True)
            if r.returncode: print('  GAGAL unduh',k['id'],r.stderr.strip()); continue
            x=dec(t); base={'nama':k['nama'],'kategori':k['kategori'],'tag':k['tag'],'sumber':'ElevenLabs','model':g['model_id'],'prompt':p,'generation_id':g['id'],'kredit':g.get('price',{}).get('credits'),'konfigurasi':setg.get(g['id'],{})}
            if k.get('pecah'):
                s=steps(x); print(' ',k['id'],'->',len(s),'langkah')
                for i,y in enumerate(s[:4]): reg(d,f"{k['id']}_{i+1}",norm(y,False),{**base,'nama':f"{k['nama']} {i+1}",'kelompok':k['id']},False)
            else: reg(d,k['id'],norm(x if k.get('loop') else trim(x),k.get('loop',False)),base,k.get('loop',False))
    else:
        a=argparse.ArgumentParser(); [a.add_argument(q) for q in ('mode','id','file')]; [a.add_argument('--'+q,default='') for q in ('nama','kategori','tag','prompt','sumber')]; a.add_argument('--loop',action='store_true'); a=a.parse_args()
        x=dec(a.file); reg(d,a.id,norm(x if a.loop else trim(x),a.loop),{'nama':a.nama or a.id,'kategori':a.kategori or 'lain','tag':[q for q in a.tag.split(',') if q],'sumber':a.sumber or 'file pengguna','prompt':a.prompt},a.loop)
    d['sfx'].sort(key=lambda q:(q['kategori'],q['id'])); json.dump(d,open(IX,'w'),ensure_ascii=False,indent=1); print(len(d['sfx']),'SFX terdaftar')
main()
