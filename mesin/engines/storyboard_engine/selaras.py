#!/usr/bin/env python3
"""Timestamp TERUKUR dari audio VO. Tiap kata naskah dikunci ke suaranya (CTC forced alignment, 20 ms), bukan diperkirakan.
Bunyi yang bukan kata (tawa, helaan napas, dll. dari tag ElevenLabs seperti [chuckles] [sighs]) dicatat terpisah dan tidak pernah jadi subtitle.
  selaras.py <vo> <naskah.txt> <waktu.json>      naskah boleh memuat [tag]; tag tidak dibaca sebagai kata
  selaras.py --dengar <vo>                       tulis apa yang benar-benar terucap (untuk memeriksa/menulis naskah)
  selaras.py --cek <media> <waktu.json>          ukur ulang dari berkas jadi, bandingkan dengan waktu.json"""
import sys,os,json,re,subprocess,glob,hashlib,tarfile,urllib.request,numpy as np
SR=16000; CACHE=os.environ.get('SD_CACHE') or os.path.expanduser('~/.cache/stickman-dunia-3d'); MD=os.path.join(CACHE,'model'); G='https://github.com/k2-fsa/sherpa-onnx/releases/download/'
CTC='asr-models/sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-v2-int8-2026-02-05'; CED='audio-tagging-models/sherpa-onnx-ced-tiny-audio-tagging-2024-04-19'
def model(m,wajib=True):
    n=m.split('/')[1]; d=os.path.join(MD,n)
    if os.path.isdir(d) and glob.glob(d+'/*.onnx'): return d
    os.makedirs(MD,exist_ok=True); t=os.path.join(MD,n+'.unduh')
    try:
        print(f'mengunduh model {n} (sekali saja)...',flush=True)
        r=subprocess.run(['curl','-fsSL','--retry','2','-m','900',G+m+'.tar.bz2','-o',t]); assert r.returncode==0,'unduhan gagal'
        with tarfile.open(t) as z: z.extractall(MD,filter='data')
        os.remove(t); return d
    except Exception as e:
        if wajib: sys.exit(f'✗ model penyelaras tidak bisa diunduh dari github.com ({e}). Izinkan domain itu, atau pakai transkrip ElevenLabs Scribe: selaras.py --scribe <words.json> <vo> <naskah.txt> <waktu.json>')
        return None
def dekode(f): p=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True); assert p.returncode==0,p.stderr.decode()[-300:]; return np.frombuffer(p.stdout,np.float32)
def token():
    tok={}
    for l in open(model(CTC)+'/tokens.txt',encoding='utf8'): a=l.rstrip('\n').rsplit(' ',1); tok[a[0] if a[0] else ' ']=int(a[1])
    return tok
def emisi(x):
    import onnxruntime as ort; s=ort.InferenceSession(model(CTC)+'/model.int8.onnx',providers=['CPUExecutionProvider']); H=320; W=20*SR; P=3*SR; N=len(x); L=[]; i=0
    while i<N: a=max(0,i-P); b=min(N,i+W+P); y=x[a:b]; y=(y-y.mean())/(y.std()+1e-5); o=s.run(None,{'x':y[None].astype(np.float32)})[0][0]; k0=(i-a)//H; L.append(o[k0:k0+max(1,(min(N,i+W)-i)//H)]); i+=W
    E=np.concatenate(L).astype(np.float32); m=E.max(1,keepdims=True); return E-(np.log(np.exp(E-m).sum(1,keepdims=True))+m)
SAT='nol satu dua tiga empat lima enam tujuh delapan sembilan'.split()
def sebut(n):
    if n<10: return SAT[n]
    if n<20: return {10:'sepuluh',11:'sebelas'}.get(n) or SAT[n-10]+' belas'
    for b,nm,se in [(10**9,'miliar',0),(10**6,'juta',0),(1000,'ribu','seribu'),(100,'ratus','seratus'),(10,'puluh',0)]:
        if n>=b: q,r=divmod(n,b); return (se if se and q==1 else sebut(q)+' '+nm)+(' '+sebut(r) if r else '')
def lisan(w): w=w.lower().replace('%',' persen').replace('rp','rupiah ' if re.search(r'rp\s*\d',w.lower()) else 'rp'); w=re.sub(r'\d[\d.]*',lambda m:' '+sebut(int(re.sub(r'\D','',m[0]) or 0))+' ',w); w=re.sub('[éèê]','e',w).replace('-',' ').replace('&',' dan '); return re.sub(r'\s+',' ',re.sub(r"[^a-z' ]",'',w)).strip()
def angka(w): return re.sub(r'[^0-9]','',w)
def kunci(E,tok,teks):
    """teks: daftar ejaan per kata -> [(awal,akhir,yakin)] detik"""
    sp=tok[' ']; ids=[];own=[]
    for i,w in enumerate(teks):
        for c in w: 
            if c in tok: ids.append(tok[c]); own.append(i)
        ids.append(sp); own.append(-1)
    ids=ids[:-1]; own=own[:-1]; S=2*len(ids)+1; T=len(E); lab=np.zeros(S,int); lab[1::2]=ids; em=E[:,lab].copy(); em[:,0::2]=E[:,[0]]; q=np.zeros(S,bool); q[1::2]=np.array(ids)==sp; em[:,q]=np.maximum(em[:,q],E[:,[0]]); df=np.zeros(S,bool); df[3::2]=lab[3::2]!=lab[1:-2:2]
    V=np.full(S,-1e18); V[0]=em[0,0]; V[1]=em[0,1]; B=np.zeros((T,S),np.int8); ix=np.arange(S)
    for f in range(1,T): M=np.stack([V,np.r_[-1e18,V[:-1]],np.where(df,np.r_[-1e18,-1e18,V[:-2]],-1e18)]); k=M.argmax(0); B[f]=k; V=M[k,ix]+em[f]
    s=S-1 if V[S-1]>V[S-2] else S-2; fr={}
    for f in range(T-1,-1,-1):
        if s%2 and own[s//2]>=0: fr.setdefault(s//2,[]).append(f)
        s-=int(B[f,s])
    R=[]
    for i in range(len(teks)):
        j=[j for j in range(len(own)) if own[j]==i and j in fr]
        if not j: R.append(None); continue
        R.append((min(fr[j[0]])*.02,(max(fr[j[-1]])+1)*.02,float(np.exp(np.mean([max(E[f,ids[k]] for f in fr[k]) for k in j])))))
    return R
def energi(x): h=SR//100; n=len(x)//h; return 20*np.log10(np.convolve(np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)),np.ones(3)/3,'same')+1e-7)
NAMA=[(('Laugh','Chuckle','Snicker','Giggle','Belly'),'tawa','[chuckles]'),(('Sigh','Breath','Gasp','Pant','Snort'),'napas','[sighs]'),(('Cough','Throat'),'berdeham','[clears throat]'),(('Cry','Sob','Whimper'),'tangis','[crying]'),(('Whistl',),'siulan','[whistles]'),(('Yawn',),'menguap','[yawns]'),(('Clap','Applause'),'tepuk tangan','[applause]'),(('Groan','Grunt'),'gerutu','[groans]')]
def penamaan(x,bunyi):
    d=model(CED,False)
    if not d or not bunyi: return
    try: import sherpa_onnx as so
    except ImportError: return
    T=so.AudioTagging(so.AudioTaggingConfig(model=so.AudioTaggingModelConfig(ced=(glob.glob(d+'/model.int8.onnx')+glob.glob(d+'/model.onnx'))[0],num_threads=2),labels=d+'/class_labels_indices.csv',top_k=12))
    for b in bunyi:
        a,c=max(0,b['s']-.12),b['e']+.12; s=T.create_stream(); s.accept_waveform(SR,np.r_[np.zeros(1600,np.float32),x[int(a*SR):int(c*SR)],np.zeros(1600,np.float32)]); sk={}
        for e in T.compute(s):
            for k,n,t in NAMA:
                if any(q in e.name for q in k): sk[(n,t)]=sk.get((n,t),0)+e.prob
        if sk: (n,t),p=max(sk.items(),key=lambda z:z[1]); b['jenis']=n; b['mirip']=t; b['yakin']=round(p,2)
def pecah(naskah):
    W=[];TG=[]
    for m in re.finditer(r'\[([^\]]*)\]|(\S+)',re.sub(r'(\S)\[',r'\1 [',naskah).replace(']','] ')):
        if m[1] is not None: TG.append((len(W),'['+m[1]+']'))
        elif re.search(r'\w',m[2]): W.append(m[2])
        elif W and re.match(r'^[.!?…,"”]+$',m[2]): W[-1]+=m[2]
    return W,TG
def ukur(vo,naskah):
    x=dekode(vo); dur=len(x)/SR; tok=token(); E=emisi(x); W,TG=pecah(naskah); ej=[lisan(w) for w in W]; R=kunci(E,tok,ej)
    # angka: model kadang menulis digit, bukan huruf; pakai ejaan yang lebih cocok
    al=[i for i,w in enumerate(W) if angka(w) and (R[i] is None or R[i][2]<.45)]+[i for i,w in enumerate(W) if lisan(w) in SAT and R[i] and R[i][2]<.45]
    dg=set()
    for i in al:
        c=list(ej); c[i]=angka(W[i]) or str(SAT.index(lisan(W[i]))); R2=kunci(E,tok,c)
        if R2[i] and R2[i][2]>(R[i][2] if R[i] else 0): ej,R=c,R2; dg.add(i)
    # kata ulang: model memakai tanda hubung
    for i,w in enumerate(W):
        if re.search(r'\w-\w',w) and '-' in tok and R[i] and R[i][2]<.6:
            c=list(ej); c[i]=re.sub(r"[^a-z-]",'',w.lower()); R2=kunci(E,tok,c)
            if R2[i] and R2[i][2]>R[i][2]: ej,R=c,R2
    return susun(x,vo,naskah,W,TG,R,dg)
def susun(x,vo,naskah,W,TG,R,dg):
    dur=len(x)/SR; db=energi(x); n=len(db); th=max(np.percentile(db,95)-27,-42); v=db>th; K=[]
    for i,w in enumerate(W):
        a,b,p=R[i]; pb=R[i-1][1] if i else 0; s=a-.04
        if a-pb>.14:  # sesudah jeda: tarik ke awal bunyinya
            f=min(n-1,int(a*100)+3); j=f
            while j>0 and v[j-1] and f-j<20: j-=1
            if f-j<20: s=min(s,j/100)
        K.append({'x':w,'s':round(max(s,pb,0),3),'e':b,'p':round(p,2)})
    for i,k in enumerate(K):
        lim=min(K[i+1]['s'] if i+1<len(K) else dur,k['e']+(.9 if i in dg else .22)); f=int(k['e']*100); jd=14 if i in dg else 1   # digit ditandai model di satu titik saja: ujungnya diikuti dari energi
        while f<n-1 and v[f:f+jd].any() and f/100<lim: f+=1
        k['e']=round(max(k['s']+.05,min(lim,f/100)),3)
    # bunyi bukan kata: energi di sela kata yang tidak menyambung ke kata mana pun
    BN=[]
    for i in range(len(K)+1):
        a=K[i-1]['e'] if i else 0; b=K[i]['s'] if i<len(K) else dur
        if b-a<.32: continue
        f0,f1=int(a*100)+4,int(b*100)-3; r=None; run=[]
        for f in range(f0,f1+1):
            on=f<f1 and f<n and db[f]>th-4
            if on and r is None: r=f
            if not on and r is not None:
                if f-r>=4: run.append([r/100,f/100])
                r=None
        if not run: continue
        g=[run[0]]
        for q in run[1:]:
            if q[0]-g[-1][1]<.36: g[-1][1]=q[1]
            else: g.append(q)
        for s,e in g:
            if e-s>=.14: BN.append({'s':round(s,2),'e':round(e,2),'jenis':'bunyi','sesudah':i-1})
    penamaan(x,BN)
    for pos,t in TG:   # cocokkan dengan [tag] yang tertulis di naskah
        c=[b for b in BN if b['sesudah']==pos-1 and 'tag' not in b]
        if c: c[0]['tag']=t
    e=np.sqrt((x[:n*160].reshape(n,160)**2).mean(1)); ref=np.percentile(e[v],96); fr=int(np.ceil(dur*30)); lv=[]
    for q in range(fr): t=q/30; ada=any(k['s']-.03<=t<=k['e']+.04 for k in K); lv.append(round(float(min(1,e[min(n-1,int(t*100)):min(n,int(t*100)+4)].max(initial=0)/ref)),2) if ada else 0)
    KL=[];c=[]
    for k in K:
        c.append(k)
        if re.search(r'[.!?…]["”’\')]*$',k['x']): KL.append(c); c=[]
    if c: KL.append(c)
    return {'metode':'terukur','durasi':round(dur,3),'kata':K,'bunyi':BN,'tag_naskah':[t for _,t in TG],'lv':lv,'kalimat':[{'teks':' '.join(q['x'] for q in c),'dari':c[0]['s'],'sampai':c[-1]['e']} for c in KL],'sidik_vo':hashlib.md5(open(vo,'rb').read()).hexdigest(),'sidik_naskah':hashlib.md5(naskah.encode()).hexdigest()}
def laporan(J,f):
    M=sorted([(k['dari'],0,k) for k in J['kalimat']]+[(b['s'],1,b) for b in J['bunyi']],key=lambda z:z[0]); L=['TIMESTAMP TERUKUR DARI AUDIO','NASKAH = kata yang diucapkan (jadi subtitle) · TAG = bunyi ekspresi, bukan kata (tidak jadi subtitle)','']; w=lambda t:f'{int(t//60)}:{t%60:05.2f}'
    for t,j,q in M:
        if j: L.append(f"{w(q['s'])} - {w(q['e'])}  TAG     {q.get('tag') or q.get('mirip','[?]')}  ({q['jenis']})")
        else: L.append(f"{w(q['dari'])} - {w(q['sampai'])}  NASKAH  {q['teks']}"); L.append('                       '+' · '.join(f"{k['x'].strip(chr(34))} {k['s']:.2f}" for k in J['kata'] if q['dari']<=k['s']<=q['sampai']))
    open(f,'w',encoding='utf8').write('\n'.join(L)+'\n')
def main():
    if sys.argv[1]=='--dengar':
        x=dekode(sys.argv[2]); E=emisi(x); inv={v:k for k,v in token().items()}; p=-1; s=''; last=0; print('Yang terucap (tanpa tanda baca):')
        for t,c in enumerate(E.argmax(1)):
            if c!=p and c:
                if t*.02-last>.4 and s.strip(): print(f'[{t0:6.2f}] {s.strip()}'); s=''
                if not s: t0=t*.02
                s+=inv.get(int(c),'?'); last=t*.02
            p=c
        print(f'[{t0:6.2f}] {s.strip()}'); return
    if sys.argv[1]=='--cek':
        J=json.load(open(sys.argv[3])); x=dekode(sys.argv[2]); g=float(sys.argv[4]) if len(sys.argv)>4 else 0; d=len(x)/SR; K=[k for k in J['kata'] if k['s']>=g+.05 and k['e']<=g+d-.05]; R=kunci(emisi(x),token(),[lisan(k['x']) for k in K]); D=[(abs(r[0]-.04-(k['s']-g)),k['x'],k['s']) for k,r in zip(K,R) if r and r[2]>.35]; D.sort(reverse=True); print(json.dumps({'kata':len(K),'diukur':len(D),'rata':round(float(np.mean([q[0] for q in D])),3),'maks':round(D[0][0],3),'meleset':[[q[1],q[2],round(q[0],2)] for q in D if q[0]>.18][:12]},ensure_ascii=False)); return
    if sys.argv[1]=='--scribe':  # cadangan bila model tidak bisa diunduh: [{text,start,end,type}] dari ElevenLabs Scribe
        import difflib; js,vo,nas,out=sys.argv[2:6]; Q=json.load(open(js)); Q=Q if isinstance(Q,list) else Q['words']; nk=open(nas,encoding='utf8').read(); W,TG=pecah(nk); D=[q for q in Q if q.get('type','word')=='word' and re.search(r'\w',q['text'])]; n=lambda w:re.sub(r'[^a-z0-9]','',lisan(w)); A=[None]*len(W)
        for t,a,b,c,d in difflib.SequenceMatcher(None,[n(w) for w in W],[n(q['text']) for q in D],False).get_opcodes():
            if b-a and d-c:
                for i in range(a,b): z=D[c+min(d-c-1,(i-a)*(d-c)//(b-a))]; A[i]=(z['start'],z['end'],1 if t=='equal' else .4)
        kos=[W[i] for i in range(len(W)) if not A[i]]; assert len(kos)<=.05*len(W),'naskah tidak cocok dengan transkrip: '+' '.join(kos[:20])
        for i in range(len(W)):
            if not A[i]: p=A[i-1][1] if i else 0; A[i]=(p,p+.05,.1)
        J=susun(dekode(vo),vo,nk,W,TG,A,set()); BN=[{'s':q['start'],'e':q['end'],'jenis':'bunyi','mirip':q['text']} for q in Q if q.get('type')=='audio_event']; J['bunyi']=BN or J['bunyi']; json.dump(J,open(out,'w'),ensure_ascii=False); laporan(J,os.path.join(os.path.dirname(os.path.abspath(out)),'timestamp.txt')); print(len(W),'kata dari Scribe,',len(J['bunyi']),'bunyi tag'); return
    vo,nas,out=sys.argv[1:4]; J=ukur(vo,open(nas,encoding='utf8').read()); json.dump(J,open(out,'w'),ensure_ascii=False); lp=os.path.join(os.path.dirname(os.path.abspath(out)),'timestamp.txt'); laporan(J,lp)
    r=[k for k in J['kata'] if k['p']<.3]; print(f"VO {J['durasi']:.2f} dtk · {len(J['kata'])} kata naskah terkunci · {len(J['bunyi'])} bunyi tag"); [print(f"  TAG {b['s']:6.2f}-{b['e']:6.2f} {b.get('tag') or b.get('mirip','[?]')} sesudah \"{J['kata'][b['sesudah']]['x'] if b['sesudah']>=0 else 'awal'}\"") for b in J['bunyi']]
    if r: print('! dengarkan lagi, mungkin naskah beda dengan yang diucapkan: '+', '.join(f"{k['x']} ({k['s']:.1f})" for k in r))
    if len(r)>max(3,.12*len(J['kata'])): sys.exit('✗ terlalu banyak kata tidak cocok. Naskah harus persis dengan VO. Lihat yang terucap: selaras.py --dengar <vo>')
    print(lp)
main()
