dist=point_distance((argument0),(argument1)/2,room_width/2,room_height/2)*argument4
dir=point_direction(room_width/2,room_height/2,(argument0),(argument1))
addx=lengthdir_x(dist,dir)
addy=lengthdir_y(dist,dir)
dist=argument3
dir=argument2
repeat (5)
{
draw_line(argument0+lengthdir_x(8,dir)*size,argument1+lengthdir_y(8,dir)*size,argument0+(lengthdir_x(8+dist,dir+36)+addx/4)*size,argument1+(lengthdir_y(8+dist,dir+36)+addy/4)*size)
draw_line(argument0+lengthdir_x(8,dir+72)*size,argument1+lengthdir_y(8,dir+72)*size,argument0+(addx/4+lengthdir_x(8+dist,dir+36))*size,argument1+(addy/4+lengthdir_y(8+dist,dir+36))*size)
dir+=72
}
repeat (5)
{
draw_line(argument0+(addx+lengthdir_x(8,dir))*size,argument1+(addy+lengthdir_y(8,dir))*size,argument0+(lengthdir_x(8+dist,dir+36)+addx/4)*size,argument1+(lengthdir_y(8+dist,dir+36)+addy/4)*size)
draw_line(argument0+(addx+lengthdir_x(8,dir+72))*size,argument1+(addy+lengthdir_y(8,dir+72))*size,argument0+(lengthdir_x(8+dist,dir+36)+addx/4)*size,argument1+(addy/4+lengthdir_y(8+dist,dir+36))*size)
dir+=72
}
/*
repeat (5)
{
draw_line(argument0+lengthdir_x(8,dir),argument1+lengthdir_y(8,dir),argument0+lengthdir_x(8+dist,dir+36)+addx/4,argument1+lengthdir_y(8+dist,dir+36)+addy/4)
draw_line(argument0+lengthdir_x(8,dir+72)+addx/4,argument1+lengthdir_y(8,dir+72)+addy/4,argument0+lengthdir_x(8+dist,dir+36),argument1+lengthdir_y(8+dist,dir+36))
dir+=72
}
repeat (5)
{
draw_line(argument0+addx+lengthdir_x(8,dir),argument1+addy+lengthdir_y(8,dir),argument0+addx+lengthdir_x(8+dist,dir+36)+addx/4,argument1+addy+lengthdir_y(8+dist,dir+36)+addy/4)
draw_line(argument0+addx+lengthdir_x(8,dir+72)+addx/4,argument1+addy+lengthdir_y(8,dir+72)+addy/4,argument0+addx+lengthdir_x(8+dist,dir+36),argument1+addy+lengthdir_y(8+dist,dir+36))
dir+=72
}
