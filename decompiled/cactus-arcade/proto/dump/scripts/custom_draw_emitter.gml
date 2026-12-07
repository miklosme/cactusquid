if energie<benlimit1[i] and energie>benlimit2[i]
{
if bconnect[i]>-1 and bconnect[i]<parts
{
if bconnection[i]=0 //{d3d_transform_add_translation(xpos[bconnect[i]]-lengthdir_x(lengthdir_x(xsize[bconnect[i]],yangle[bconnect[i]]+yangle2[bconnect[i]]),angle[bconnect[i]]+angle2[bconnect[i]])*(8-size2*7),ypos[bconnect[i]]-lengthdir_y(lengthdir_x(xsize[bconnect[i]],yangle[bconnect[i]]+yangle2[bconnect[i]]),angle[bconnect[i]]+angle2[bconnect[i]])*(8-size2*7),zpos[bconnect[i]]+lengthdir_y(xsize[bconnect[i]],yangle[bconnect[i]]+yangle2[bconnect[i]])*(8-size2*7))}
{
bxpos[i]=xpos[bconnect[i]]-lengthdir_x(lengthdir_x(xsize[bconnect[i]],yangle[bconnect[i]]+yangle2[bconnect[i]]),angle[bconnect[i]]+angle2[bconnect[i]])*(8-size2*7)
bypos[i]=ypos[bconnect[i]]-lengthdir_y(lengthdir_x(xsize[bconnect[i]],yangle[bconnect[i]]+yangle2[bconnect[i]]),angle[bconnect[i]]+angle2[bconnect[i]])*(8-size2*7)
}
if bconnection[i]=1 //{d3d_transform_add_translation(xpos[bconnect[i]]+lengthdir_x(lengthdir_x(ysize[bconnect[i]],xangle[bconnect[i]]+xangle2[bconnect[i]]),angle[bconnect[i]]+angle2[bconnect[i]]-90)*(8-size2*7),ypos[bconnect[i]]+lengthdir_y(lengthdir_x(ysize[bconnect[i]],xangle[bconnect[i]]+xangle2[bconnect[i]]),angle[bconnect[i]]+angle2[bconnect[i]]-90)*(8-size2*7),zpos[bconnect[i]]+lengthdir_y(ysize[bconnect[i]],xangle[bconnect[i]]+xangle2[bconnect[i]])*(8-size2*7))}
{
bxpos[i]=xpos[bconnect[i]]+lengthdir_x(lengthdir_x(ysize[bconnect[i]],xangle[bconnect[i]]+xangle2[bconnect[i]]),angle[bconnect[i]]+angle2[bconnect[i]]-90)*(8-size2*7)
bypos[i]=ypos[bconnect[i]]+lengthdir_y(lengthdir_x(ysize[bconnect[i]],xangle[bconnect[i]]+xangle2[bconnect[i]]),angle[bconnect[i]]+angle2[bconnect[i]]-90)*(8-size2*7)
}
if bconnection[i]=2 //{d3d_transform_add_translation(xpos[bconnect[i]]-lengthdir_x(lengthdir_x(zsize[bconnect[i]],yangle[bconnect[i]]+yangle2[bconnect[i]]),angle[bconnect[i]]+angle2[bconnect[i]])*(8-size2*7),ypos[bconnect[i]]-lengthdir_y(lengthdir_x(zsize[bconnect[i]],yangle[bconnect[i]]+yangle2[bconnect[i]]),angle[bconnect[i]]+angle2[bconnect[i]])*(8-size2*7),zpos[bconnect[i]]+lengthdir_y(zsize[bconnect[i]],yangle[bconnect[i]]+yangle2[bconnect[i]])*(8-size2*7))}
{
bxpos[i]=xpos[bconnect[i]]-lengthdir_x(lengthdir_x(zsize[bconnect[i]],yangle[bconnect[i]]+yangle2[bconnect[i]]),angle[bconnect[i]]+angle2[bconnect[i]])*(8-size2*7)
bypos[i]=ypos[bconnect[i]]-lengthdir_y(lengthdir_x(zsize[bconnect[i]],yangle[bconnect[i]]+yangle2[bconnect[i]]),angle[bconnect[i]]+angle2[bconnect[i]])*(8-size2*7)
}
}
if bvisible[i]=1
{
length=point_distance(0,0,bxpos[i],bypos[i])
dir1=point_direction(0,0,bxpos[i],bypos[i])
dir2=point_direction(0,0,-bxpos[i],bypos[i])
draw_set_blend_mode(bm_normal)
if bmirror[i]=0 or bmirror[i]=1 draw_sprite_ext(sprite0,0,x+lengthdir_x(length,dir1+hspeed*12+enemyangle),y+lengthdir_y(length,dir1+hspeed*12+enemyangle),size*0.2,size*0.2,0,c_white,1)
if bmirror[i]=0 or bmirror[i]=2 draw_sprite_ext(sprite0,0,x+lengthdir_x(length,dir2+hspeed*12+enemyangle),y+lengthdir_y(length,dir2+hspeed*12+enemyangle),size*0.2,size*0.2,0,c_white,1)
draw_set_blend_mode(bm_add)
if bmirror[i]=0 or bmirror[i]=2 draw_circle_color(-0.5+x+lengthdir_x(length,dir2+hspeed*12+enemyangle),-0.5+y+lengthdir_y(length,dir2+hspeed*12+enemyangle),size*2,c_red,c_black,0)
if bmirror[i]=0 or bmirror[i]=1 draw_circle_color(-0.5+x+lengthdir_x(length,dir1+hspeed*12+enemyangle),-0.5+y+lengthdir_y(length,dir1+hspeed*12+enemyangle),size*2,c_red,c_black,0)
}
}
