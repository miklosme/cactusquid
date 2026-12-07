my_x1=x+lengthdir_x(point_distance(x,y,x-image_xscale*16,y-image_yscale*16),point_direction(x,y,x-image_xscale*16,y-image_yscale*16)+argument1)
my_x2=x+lengthdir_x(point_distance(x,y,x+image_xscale*16,y-image_yscale*16),point_direction(x,y,x+image_xscale*16,y-image_yscale*16)+argument1)
my_x3=x+lengthdir_x(point_distance(x,y,x+image_xscale*16,y+image_yscale*16),point_direction(x,y,x+image_xscale*16,y+image_yscale*16)+argument1)
my_x4=x+lengthdir_x(point_distance(x,y,x-image_xscale*16,y+image_yscale*16),point_direction(x,y,x-image_xscale*16,y+image_yscale*16)+argument1)
my_y1=y+lengthdir_y(point_distance(x,y,x-image_xscale*16,y-image_yscale*16),point_direction(x,y,x-image_xscale*16,y-image_yscale*16)+argument1)
my_y2=y+lengthdir_y(point_distance(x,y,x+image_xscale*16,y-image_yscale*16),point_direction(x,y,x+image_xscale*16,y-image_yscale*16)+argument1)
my_y3=y+lengthdir_y(point_distance(x,y,x+image_xscale*16,y+image_yscale*16),point_direction(x,y,x+image_xscale*16,y+image_yscale*16)+argument1)
my_y4=y+lengthdir_y(point_distance(x,y,x-image_xscale*16,y+image_yscale*16),point_direction(x,y,x-image_xscale*16,y+image_yscale*16)+argument1)


if argument2=0
{
x1=my_x1-argument3+random(argument3*2)
x2=my_x2-argument3+random(argument3*2)
x3=my_x3-argument3+random(argument3*2)
x4=my_x4-argument3+random(argument3*2)
y1=my_y1-argument3+random(argument3*2)
y2=my_y2-argument3+random(argument3*2)
y3=my_y3-argument3+random(argument3*2)
y4=my_y4-argument3+random(argument3*2)
if argument0=1
{
draw_primitive_begin(pr_linestrip)
draw_vertex(x1,y1)
draw_vertex(x2,y2)
draw_vertex(x3,y3)
draw_vertex(x4,y4)
draw_vertex(x1,y1)
draw_primitive_end()
}
else
{
draw_primitive_begin(pr_trianglestrip)
draw_vertex(x1,y1)
draw_vertex(x2,y2)
draw_vertex(x3,y3)
draw_vertex(x4,y4)
draw_vertex(x1,y1)
draw_primitive_end()
}
}
else
{
if argument0=1
{
draw_primitive_begin(pr_linestrip)
draw_vertex(my_x1-argument3+random(argument3*2),my_y1-argument3+random(argument3*2))
draw_vertex(my_x2-argument3+random(argument3*2),my_y2-argument3+random(argument3*2))
draw_vertex(my_x3-argument3+random(argument3*2),my_y3-argument3+random(argument3*2))
draw_vertex(my_x4-argument3+random(argument3*2),my_y4-argument3+random(argument3*2))
draw_vertex(my_x1-argument3+random(argument3*2),my_y1-argument3+random(argument3*2))
draw_primitive_end()
}
else
{
draw_primitive_begin(pr_trianglestrip)
draw_vertex(my_x1-argument3+random(argument3*2),my_y1-argument3+random(argument3*2))
draw_vertex(my_x2-argument3+random(argument3*2),my_y2-argument3+random(argument3*2))
draw_vertex(my_x3-argument3+random(argument3*2),my_y3-argument3+random(argument3*2))
draw_vertex(my_x4-argument3+random(argument3*2),my_y4-argument3+random(argument3*2))
draw_vertex(my_x1-argument3+random(argument3*2),my_y1-argument3+random(argument3*2))
draw_primitive_end()
}
}

/*if argument0=1
{
draw_line(x1,y1,x4,y3)
draw_line(x1,y1,x3,y4)
draw_line(x2,y2,x4,y3)
draw_line(x2,y2,x3,y4)
}
else
{
draw_triangle(x1,y1,x4,y3,x2,y2,argument0)
draw_triangle(x1,y1,x3,y4,x2,y2,argument0)
}
