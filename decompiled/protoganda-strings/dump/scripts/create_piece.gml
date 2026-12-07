

if mode=0 or mode=1
{
if parts>=99 exit
with my_enemy
{
xsize[parts]=3
ysize[parts]=3
zsize[parts]=3
xpos[parts]=8
ypos[parts]=0
zpos[parts]=0
yangle[parts]=0
xangle[parts]=0
angle[parts]=0
hidden[parts]=1
xcentered[parts]=1
ycentered[parts]=1
zcentered[parts]=1
smooth[parts]=1
hue[parts]=0
sat[parts]=0
val[parts]=255
alpha[parts]=1
connect[parts]=-1
connection[parts]=0
rotorder[parts]=0
elimit[parts]=0
mirroring[parts]=0


yangle2[parts]=0
xangle2[parts]=0
angle2[parts]=0

yangle3[parts]=0
xangle3[parts]=0
angle3[parts]=0

elimit1[parts]=1000
elimit2[parts]=0
limitsize[parts]=0
exists[parts]=1

turn[parts]=0
type[parts]=0
xrotate[parts]=0
yrotate[parts]=0
zrotate[parts]=0
rotype[parts]=0
xsway[parts]=0
zsway[parts]=0
ysway[parts]=0
sway[parts]=0
mlink[parts]=0

xinherit[parts]=1
yinherit[parts]=1
zinherit[parts]=1

current=parts
parts+=1
}
select=parts
parts+=1
}

if mode=2 or mode=3
{
if beams>=99 exit
with my_enemy
{
bxpos[beams]=8
bypos[beams]=0
bangle[beams]=0
bvisible[beams]=1
bstartangle[beams]=0
bdiradd[beams]=0
breset[beams]=1
bcontinue[beams]=0
bsequence[beams]=300
bposition[beams]=300
bthreshold[beams]=1
bgravity[beams]=0
bgravitydir[beams]=0
bmaxspeed[beams]=5
bfriction[beams]=0
bangle2[beams]=0
bspeed2[beams]=2
bsway[beams]=0
bswayadd[beams]=0
bconnect[beams]=-1
bconnection[beams]=0
binherit[beams]=0
bcenter[beams]=0
btarget[beams]=0
bhue[beams]=0
bgrelative[beams]=0
bgtarget[beams]=0
bfrelative[beams]=0
bftarget[beams]=0
bmirror[beams]=0
bpause[beams]=0
bshot[beams]=0
btype[beams]=0
bsize[beams]=0.3
blink[beams]=-1
bspeed[beams]=2
bspeedadd[beams]=0
bstartspeed[beams]=2
breload[beams]=0
bprecision[beams]=0
bbullets[beams]=1
bspread[beams]=0
benlimit1[beams]=1000
benlimit2[beams]=0
beinherit[parts]=1
current=beams
beams+=1
}
select=beams
beams+=1
}

if mode=4
{
if waypoints>=99 exit
with my_enemy
{
get_x[waypoints]=160
get_y[waypoints]=70
current=waypoints
waypoints+=1
}
select=waypoints
waypoints+=1
}
