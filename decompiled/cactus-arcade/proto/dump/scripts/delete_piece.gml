with edit_enemy
{
if parts>0
{
i=current
repeat ((parts-current))
{
if connect[i]=current connect[i]=-1
if connect[i]>current connect[i]-=1
}
i=current
repeat ((parts-current)-1)
{
xsize[i]=xsize[i+1]
ysize[i]=ysize[i+1]
zsize[i]=zsize[i+1]
xpos[i]=xpos[i+1]
ypos[i]=ypos[i+1]
zpos[i]=zpos[i+1]
yangle[i]=yangle[i+1]
xangle[i]=xangle[i+1]
angle[i]=angle[i+1]
hidden[i]=hidden[i+1]
xcentered[i]=xcentered[i+1]
ycentered[i]=ycentered[i+1]
zcentered[i]=zcentered[i+1]
smooth[i]=smooth[i+1]
hue[i]=hue[i+1]
sat[i]=sat[i+1]
val[i]=val[i+1]
alpha[i]=alpha[i+1]
connect[i]=connect[i+1]
connection[i]=connection[i+1]
rotorder[i]=rotorder[i+1]
elimit1[i]=elimit1[i+1]
elimit2[i]=elimit2[i+1]
limitsize[i]=limitsize[i+1]
mirroring[i]=mirroring[i+1]
exists[i]=exists[i+1]
yangle2[i]=yangle2[i+1]
xangle2[i]=xangle2[i+1]
angle2[i]=angle2[i+1]
yangle3[i]=yangle3[i+1]
xangle3[i]=xangle3[i+1]
angle3[i]=angle3[i+1]
xinherit[i]=xinherit[i+1]
yinherit[i]=yinherit[i+1]
zinherit[i]=zinherit[i+1]
turn[i]=turn[i+1]
type[i]=type[i+1]
xrotate[i]=xrotate[i+1]
yrotate[i]=yrotate[i+1]
zrotate[i]=zrotate[i+1]
rotype[i]=rotype[i+1]
xsway[i]=xsway[i+1]
zsway[i]=zsway[i+1]
ysway[i]=ysway[i+1]
sway[i]=sway[i+1]
mlink[i]=mlink[i+1]
i+=1
}
i=0
repeat (beams)
{
if bconnect[i]=current {bconnect[i]=-1 bxpos[i]=8 bypos[i]=0} else {if bconnect[i]>current bconnect[i]-=1}
i+=1
}
parts-=1
current=parts-1
}
}
