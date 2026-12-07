sound_play(sound8)

if mirroring[i]=1 or mirroring[i]=0
{
my_id=instance_create(x+xpos[i],y+ypos[i],enemypiece)
my_id.z=z+zpos[i]
//my_id.direction=point_direction(0,0,xpos[i],ypos[i])-20+random(40)
my_id.right=0
my_id.type=type[i]
my_id.xsize=xsize[i]//*limitsize[i]
my_id.ysize=ysize[i]//*limitsize[i]
my_id.zsize=zsize[i]//*limitsize[i]
my_id.xcentered=xcentered[i]
my_id.ycentered=ycentered[i]
my_id.zcentered=zcentered[i]
my_id.color=make_color_hsv(hue[i],sat[i],val[i])
my_id.rotorder=rotorder[i]
my_id.xangle=xangle[i]+xangle2[i]
my_id.yangle=yangle[i]+yangle2[i]-hspeed*12+rotangle
my_id.zangle=angle[i]+angle2[i]+hspeed*12+enemyangle
instance_create(my_id.x,my_id.y,explosion)
}

if mirroring[i]=2 or mirroring[i]=0
{
my_id=instance_create(x-xpos[i],y+ypos[i],enemypiece)
my_id.z=z+zpos[i]
my_id.direction=point_direction(0,0,-xpos[i],ypos[i])-20+random(40)
my_id.right=1
my_id.type=type[i]
my_id.xsize=xsize[i]//*limitsize[i]
my_id.ysize=ysize[i]//*limitsize[i]
my_id.zsize=zsize[i]//*limitsize[i]
my_id.xcentered=xcentered[i]
my_id.ycentered=ycentered[i]
my_id.zcentered=zcentered[i]
my_id.color=make_color_hsv(hue[i],sat[i],val[i])
my_id.rotorder=rotorder[i]
my_id.xangle=xangle[i]+xangle2[i]
my_id.yangle=-yangle[i]-yangle2[i]-hspeed*12+rotangle
if rotorder[i]=2 my_id.zangle=-angle[i]-angle2[i]+hspeed*12+enemyangle-180 else my_id.zangle=-angle[i]-angle2[i]+hspeed*12+enemyangle
instance_create(my_id.x,my_id.y,explosion)
}

