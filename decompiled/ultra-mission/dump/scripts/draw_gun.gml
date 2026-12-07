with gun
{
dist=point_distance(player.x,player.y,mouse_x,mouse_y)
dir=point_direction(player.x,player.y,mouse_x,mouse_y)
if dist>8 dist=8
x=player.x+lengthdir_x(dist,dir)
y=player.y+lengthdir_y(dist,dir)
image_angle=dir
draw_outline(sprite_index,image_index,x,y)
}
