i=0
start_x1=argument0*0.25
start_y1=argument1*0.125
while i<100 and point_distance(start_x1,start_y1,argument2*0.25,argument3*0.125)>4
{
start_x2=start_x1+lengthdir_x(2+random(4),point_direction(start_x1,start_y1,argument2*0.25,argument3*0.125)-45+random(90))
start_y2=start_y1+lengthdir_y(2+random(4),point_direction(start_x1,start_y1,argument2*0.25,argument3*0.125)-45+random(90))
draw_line_width_color(start_x1,start_y1,start_x2,start_y2,3,c64_red,c64_red)
draw_line_color(start_x1,start_y1,start_x2,start_y2,c64_orange,c64_orange)
start_x1=start_x2
start_y1=start_y2
}
draw_line_color(start_x1,start_y1,argument2*0.25,argument3*0.125,c64_red,c64_red)
