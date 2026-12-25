"""Range les attributs des personnages sur moins d'octets (normales 8 bits, teintes 8 bits, os et poids 8 bits), sans toucher aux formes.
python outils/allege.py assets/models/noel.glb ..."""
import json,struct,sys,numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def lit(j,B,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=CT[a['componentType']];n=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0)
    if st and st!=n*t().itemsize: x=np.stack([np.frombuffer(B,t,n,o+k*st) for k in range(a['count'])])
    else: x=np.frombuffer(B,t,a['count']*n,o).reshape(-1,n)
    if a.get('normalized'): x=x.astype(np.float32)/np.iinfo(t).max
    return x
for f in sys.argv[1:]:
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:];role={}
    for m in j['meshes']:
        for p in m['primitives']:
            for k,i in p['attributes'].items(): role[i]=k
            role[p['indices']]='I'
    out=bytearray();vues=[]
    for i,a in enumerate(j['accessors']):
        x=lit(j,B,i);r=role.get(i,'');norm=False;st=0
        if r=='NORMAL': x=np.concatenate([np.clip(np.round(x*127),-127,127).astype(np.int8),np.zeros((len(x),1),np.int8)],1);norm=True;st=4;ty=5120
        elif r.startswith('COLOR'): x=np.clip(np.round(x*255),0,255).astype(np.uint8);x=x if x.shape[1]==4 else np.concatenate([x,np.full((len(x),1),255,np.uint8)],1);a['type']='VEC4';norm=True;ty=5121
        elif r.startswith('WEIGHTS'): q=np.round(x/np.maximum(x.sum(1,keepdims=True),1e-9)*255).astype(np.int32);q[np.arange(len(q)),q.argmax(1)]+=255-q.sum(1);x=q.astype(np.uint8);norm=True;ty=5121
        elif r.startswith('JOINTS'): x=x.astype(np.uint8);ty=5121
        elif r.startswith('TEXCOORD') and x.min()>=0 and x.max()<=1: x=np.round(x*65535).astype(np.uint16);norm=True;ty=5123
        elif r=='I': x=x.astype(np.uint16 if x.max()<65535 else np.uint32);ty=5123 if x.dtype==np.uint16 else 5125
        else: x=x.astype(np.float32) if a['componentType']==5126 else x;ty=a['componentType']
        while len(out)%4: out.append(0)
        v={'buffer':0,'byteOffset':len(out),'byteLength':x.nbytes}
        if st: v['byteStride']=st
        if r=='I': v['target']=34963
        elif r: v['target']=34962
        out+=x.tobytes();a['bufferView']=len(vues);a['componentType']=ty;a.pop('byteOffset',0);a.pop('normalized',0)
        if norm: a['normalized']=True
        if r!='POSITION' and r!='': a.pop('min',0);a.pop('max',0)
        vues.append(v)
    assert not j.get('images'),f
    while len(out)%4: out.append(0)
    j['bufferViews']=vues;j['buffers']=[{'byteLength':len(out)}];e=set(j.get('extensionsUsed',[]))|{'KHR_mesh_quantization'};j['extensionsUsed']=sorted(e);j['extensionsRequired']=sorted(set(j.get('extensionsRequired',[]))|{'KHR_mesh_quantization'})
    J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4);d=b'glTF'+struct.pack('<II',2,28+len(J)+len(out))+struct.pack('<I',len(J))+b'JSON'+J+struct.pack('<I',len(out))+b'BIN\0'+bytes(out);open(f,'wb').write(d);print(f,len(b)//1024,'->',len(d)//1024,'Ko')
