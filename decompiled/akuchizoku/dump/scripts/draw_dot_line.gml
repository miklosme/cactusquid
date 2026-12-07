dir=point_direction(argument0,argument1,argument2,argument3)
x_add=lengthdir_x(16,dir)
y_add=lengthdir_y(16,dir)
start_x=argument0
start_y=argument1
repeat point_distance(argument0,argument1,argument2,argument3)*(1/16)
{
draw_sprite_ext(dot,image_index,floor(start_x/4)*4,floor(start_y/4)*4,1,1,image_angle,argument4,argument5)
start_x+=x_add
start_y+=y_add
}
