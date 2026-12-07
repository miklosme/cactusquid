if instance_number(bullet)>250 exit
if energie<benlimit1[i] and energie>benlimit2[i]
{
if bposition[i]>0 bposition[i]-=1 else custom_sequence_end()
if bposition[i]<bthreshold[i]
{
if breload[i]>0 breload[i]-=1 else
{
sound_play(sound3)
if bbullets[i]>1 tempdir=-((bbullets[i]-1)*bspread[i])*0.5 else tempdir=0
repeat (bbullets[i])
{
if bmirror[i]=0 or bmirror[i]=1
{
if hspeed>0 or enemyangle>0 or enemyangle<0
{
length=point_distance(0,0,bxpos[i],bypos[i])
dir1=point_direction(0,0,bxpos[i],bypos[i])
my_id=instance_create(x+lengthdir_x(length,dir1+hspeed*12+enemyangle),y+lengthdir_y(length,dir1+hspeed*12+enemyangle),bullet)
}
else my_id=instance_create(x+bxpos[i],y+bypos[i],bullet)
if bsway[i]=1 my_id.direction=270+(beinherit[i]*enemyangle)+bstartangle[i]+tempdir-bprecision[i]*0.5+random(bprecision[i])+lengthdir_x(bswayadd[i],bangle[i]) else my_id.direction=270+(beinherit[i]*enemyangle)+bstartangle[i]+tempdir+bangle[i]-bprecision[i]*0.5+random(bprecision[i])
if bcenter[i]=1 my_id.direction=point_direction(x,y,x+bxpos[i],y+bypos[i])
if bconnect[i]>-1 and bconnect[i]<parts
{
if binherit[i]=1 my_id.direction=xangle[bconnect[i]]+xangle2[bconnect[i]]
if binherit[i]=2 my_id.direction=yangle[bconnect[i]]+yangle2[bconnect[i]]-hspeed*12+rotangle
if binherit[i]=3 my_id.direction=-180+angle[bconnect[i]]+angle2[bconnect[i]]+hspeed*12+enemyangle
}
if btarget[i]=1 
{
if instance_exists(player) my_id.direction=point_direction(x+bxpos[i],y+bypos[i],player.x,player.y)+tempdir-bprecision[i]*0.5+random(bprecision[i]) else my_id.direction=point_direction(x+bxpos[i],y+bypos[i],160,400)+tempdir-bprecision[i]*0.5+random(bprecision[i])
}
my_id.speed=bspeed[i]
my_id.gravity=bgravity[i]
if bgtarget[i]=1 
{
if instance_exists(player) my_id.gravity_direction=point_direction(x+bxpos[i],y+bypos[i],player.x,player.y) else my_id.gravity_direction=point_direction(x+bxpos[i],y+bypos[i],160,400) 
} 
else 
{
if bgrelative[i]=1 my_id.gravity_direction=my_id.direction+bgravitydir[i] else my_id.gravity_direction=-90+bgravitydir[i]
}
my_id.friction=bfriction[i]
if bftarget=1 my_id.target=1 else my_id.target=0
if bfrelative[i]=1 my_id.angle2=270+my_id.direction+bangle2[i] else my_id.angle2=270+bangle2[i]
my_id.speed2=bspeed2[i]
my_id.relative=bfrelative[i]
my_id.maxspeed=bmaxspeed[i]
if global.ikaruga=0 my_id.image_blend=make_color_hsv(bhue[i],255,255) else {if bori[i]=1 my_id.image_blend=c_red else my_id.image_blend=c_blue}
}

if bmirror[i]=0 or bmirror[i]=2
{
if hspeed>0 or enemyangle>0 or enemyangle<0
{
length=point_distance(0,0,-bxpos[i],bypos[i])
dir1=point_direction(0,0,-bxpos[i],bypos[i])
my_id=instance_create(x+lengthdir_x(length,dir1+hspeed*12+enemyangle),y+lengthdir_y(length,dir1+hspeed*12+enemyangle),bullet)
}
else my_id=instance_create(x-bxpos[i],y+bypos[i],bullet)
if bsway[i]=1 my_id.direction=270+(beinherit[i]*enemyangle)-bstartangle[i]-tempdir-bprecision[i]*0.5+random(bprecision[i])-lengthdir_x(bswayadd[i],bangle[i]) else my_id.direction=270+(beinherit[i]*enemyangle)-bstartangle[i]-tempdir-bangle[i]-bprecision[i]*0.5+random(bprecision[i])
if bcenter[i]=1 my_id.direction=point_direction(x,y,x-bxpos[i],y+bypos[i])
if btarget[i]=1 
{
if instance_exists(player) my_id.direction=point_direction(x-bxpos[i],y+bypos[i],player.x,player.y)-tempdir-bprecision[i]*0.5+random(bprecision[i]) else my_id.direction=point_direction(x-bxpos[i],y+bypos[i],160,400)-tempdir-bprecision[i]*0.5+random(bprecision[i])
}
if bconnect[i]>-1 and bconnect[i]<parts
{
if binherit[i]=1 my_id.direction=-xangle[bconnect[i]]-xangle2[bconnect[i]]+hspeed*12
if binherit[i]=2 my_id.direction=-yangle[bconnect[i]]-yangle2[bconnect[i]]-hspeed*12+rotangle
if binherit[i]=3 my_id.direction=-angle[bconnect[i]]-angle2[bconnect[i]]+hspeed*12
}
my_id.speed=bspeed[i]
my_id.gravity=bgravity[i]
if bgtarget[i]=1 
{
if instance_exists(player) my_id.gravity_direction=point_direction(x-bxpos[i],y+bypos[i],player.x,player.y) else my_id.gravity_direction=point_direction(x-bxpos[i],y+bypos[i],160,400) 
} 
else 
{
if bgrelative[i]=1 my_id.gravity_direction=my_id.direction-bgravitydir[i] else my_id.gravity_direction=-90-bgravitydir[i]
}
my_id.friction=bfriction[i]
if bftarget=1 my_id.target=1 else my_id.target=0
if bfrelative[i]=1 my_id.angle2=270-my_id.direction-bangle2[i] else my_id.angle2=270-bangle2[i]
my_id.speed2=bspeed2[i]
my_id.relative=bfrelative[i]
my_id.maxspeed=bmaxspeed[i]
if global.ikaruga=0 my_id.image_blend=make_color_hsv(bhue[i],255,255) else {if bori[i]=0 my_id.image_blend=c_red else my_id.image_blend=c_blue}
}

tempdir+=bspread[i]
}

breload[i]=bpause[i]
bspeed[i]+=bspeedadd[i]
bangle[i]+=bdiradd[i]
}
}
else
{
if bcontinue[i]=1 
{
if bpause[i]>0 bangle[i]+=bdiradd[i]*(1/bpause[i]) else bangle[i]+=bdiradd[i]
}
}
}
