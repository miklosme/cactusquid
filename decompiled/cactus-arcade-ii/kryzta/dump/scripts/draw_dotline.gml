dir=point_direction(argument0,argument1,argument2,argument3)
addx=lengthdir_x(20,dir)
addy=lengthdir_y(20,dir)
start_x=argument0+addx*fraction
start_y=argument1+addy*fraction
repeat floor((point_distance(argument0,argument1,argument2,argument3)-10)*0.05)
{
draw_line_width(start_x,start_y,start_x+addx*0.5,start_y+addy*0.5,argument4)
start_x+=addx
start_y+=addy
}
