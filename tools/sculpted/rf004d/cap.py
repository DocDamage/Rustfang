part='head'
a=np.arange(112)[None,:]*2*pi/112
def circle(depth,w,r,row,c=-12):
    return np.stack([w*np.sin(a),c+r*np.cos(a),row-depth*np.cos(a)],-1)[0]
def brim(rows,m,n):
    p=np.stack([circle(*row) for row in rows])
    grid(n,p,m)
    return p
p=brim([(5,2,2,44),(11,23,27,45),(19,47,54,51),(27,59,65,55),
        (26,62,67,61),(25,61,66,68),(22,53,61,76),(19,48,53,78)],cap,'Crown in white twill')
tube('Crown welt',np.vstack([p[4],p[4,0]]),.97,glove)
p=brim([(20,48,54,73),(21,49,55,77),(21,49,55,91),(21,47,54,94)],black,'Cap band')
tube('Band edge',np.vstack([p[-1],p[-1,0]]),1.17,patent)
t=np.linspace(-1.32,1.32,81)[None,:];sweep=np.linspace(0,1,14)[:,None]
cs=np.cos(t)
x=(47+3*sweep)*np.sin(t);d=-10+(54+14*sweep)*cs
h=93-21*cs-4*sweep*cs
v=np.stack([x,d,h],-1)
o=grid('Visor',v,patent,False);o.modifiers.new('Blade','SOLIDIFY').thickness=.004
tube('Visor lip',v[-1]+[0,0,1],1,black)
route('Gold braid',[(-45,7,83),(-34,30,72),(-22,40,65),(0,46,62),(22,40,65),(34,30,72),(45,7,83)],1.23,gold)
for s in (-1,1):
    ball('Stud',(s*45,9,82),(3.7,3.1,3.7),gold)
for j,(r,d,m) in enumerate([(10,55,metal),(8.7,57,gold),(6,58,metal)]):
    ball('Medallion',(0,d,42),(r,1.8,r),m)
a=np.arange(10)*pi/5;r=np.where(np.arange(10)%2,2.8,6.6)
flap('Cap star',list(zip(r*np.sin(a),np.full(10,60),42-r*np.cos(a))),gold)
