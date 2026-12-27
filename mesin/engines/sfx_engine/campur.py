#!/usr/bin/env python3
"""Campur VO + SFX + suasana. campur.py <rencana.json> <keluar.wav>. rencana: {durasi, vo, musik, peristiwa:[[t,id,kuat,pan]], suasana:[[dari,sampai,id,kuat]]}"""
import json,sys,os,subprocess,numpy as np
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..')); SR=48000; P=json.load(open(sys.argv[1])); IX={q['id']:q for q in json.load(open(f'{R}/database/sfx/index.json'))['sfx']}; KEL={}
for q in IX.values():
    if q.get('kelompok'): KEL.setdefault(q['kelompok'],[]).append(q['id'])
N=int(P['durasi']*SR); C={}
def dek(f): p=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True); assert p.returncode==0,p.stderr.decode()[-200:]; return np.frombuffer(p.stdout,np.float32).reshape(-1,2)
def amb(id):
    if id not in C: C[id]=dek(f"{R}/{IX[id]['file']}")
    return C[id]
def tambah(b,x,t,g,pan=0): 
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]; 
    if len(x): b[i:i+len(x),0]+=x[:,0]*g*(1-max(0,pan)*.6); b[i:i+len(x),1]+=x[:,1]*g*(1+min(0,pan)*.6)
fx=np.zeros((N,2),np.float32); su=np.zeros((N,2),np.float32); hil=[]; rng=np.random.default_rng(3); last={}
for e in P['peristiwa']:
    t,id,g=e[0],e[1],e[2] if len(e)>2 else .7; pan=e[3] if len(e)>3 else 0
    if id in KEL: o=[q for q in KEL[id] if q!=last.get(id)]; k=o[int(rng.integers(len(o)))]; last[id]=k
    elif id in IX: k=id
    else: hil.append(id); continue
    tambah(fx,amb(k)*float(rng.uniform(.92,1.05) if id in KEL else 1),t,g,pan)
for d,s,id,g in P['suasana']:
    if id not in IX: hil.append(id); continue
    x=amb(id); n=int((s-d)*SR); 
    if n<=0: continue
    f=min(int(.45*SR),n//3); y=np.tile(x,(n//len(x)+2,1))[:n+0].copy(); y[:f]*=np.linspace(0,1,f)[:,None]**.7; y[-f:]*=np.linspace(1,0,f)[:,None]**.7; tambah(su,y,d,g)
vo=np.zeros((N,2),np.float32)
if P.get('vo'): v=dek(P['vo']); r=np.sqrt((v[np.abs(v).max(1)>.02]**2).mean()) if (np.abs(v)>.02).any() else 1; tambah(vo,v*(.13/r),0,1)
e=np.abs(vo).max(1); w=int(.09*SR); e=np.convolve(e,np.ones(w)/w,'same')[:N]; duck=1-.5*np.clip(e/.05,0,1); w=int(.2*SR); duck=np.convolve(duck,np.ones(w)/w,'same')[:N,None]
mx=vo+fx*(1-.28*np.clip(e/.05,0,1))[:,None]+su*duck
if P.get('musik'): m=dek(P['musik']); m=np.tile(m,(N//len(m)+1,1))[:N]; r=np.sqrt((m**2).mean()) or 1; mx=mx+m*(.028/r)*duck
mx=np.tanh(mx*1.1)/np.tanh(1.1); pk=np.abs(mx).max() or 1; mx*=min(1,.95/pk); f=int(.25*SR); mx[-f:]*=np.linspace(1,0,f)[:,None]
p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af',f"loudnorm=I={-14 if P.get('vo') or P.get('musik') else -20}:TP=-1.5:LRA=11",'-ar',str(SR),'-c:a','pcm_s16le',sys.argv[2]],input=mx.astype(np.float32).tobytes(),capture_output=True); assert p.returncode==0,p.stderr.decode()[-300:]
print(json.dumps({'peristiwa':len(P['peristiwa']),'suasana':len(P['suasana']),'hilang':sorted(set(hil)),'dipakai':sorted({e[1] for e in P['peristiwa']}|{s[2] for s in P['suasana']})}))
