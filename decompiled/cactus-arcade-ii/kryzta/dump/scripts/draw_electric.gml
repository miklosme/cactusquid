start_x=argument0
start_y=argument1
alpha=draw_get_alpha()
while point_distance(start_x,start_y,argument2,argument3)>30
{
dir=point_direction(start_x,start_y,argument2,argument3)-30+random(60)
dist=random(30)
draw_set_alpha(0.2+random(0.5))
addx=lengthdir_x(dist,dir)
addy=lengthdir_y(dist,dir)
draw_line(start_x,start_y,start_x+addx,start_y+addy)
start_x+=addx
start_y+=addy
}
draw_line(start_x,start_y,argument2,argument3)
