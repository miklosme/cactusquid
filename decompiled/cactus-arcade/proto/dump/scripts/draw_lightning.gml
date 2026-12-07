if global.ikaruga=1 exit
i=0
start_x1=x
start_y1=y
while i<100 and point_distance(start_x1,start_y1,argument0,argument1)>5
{
start_x2=start_x1+lengthdir_x(2+random(12),point_direction(start_x1,start_y1,argument0,argument1)-45+random(90))
start_y2=start_y1+lengthdir_y(2+random(12),point_direction(start_x1,start_y1,argument0,argument1)-45+random(90))
draw_line_color(start_x1,start_y1,start_x2,start_y2,c_white,c_white)
start_x1=start_x2
start_y1=start_y2
}
draw_line_color(start_x1,start_y1,argument0,argument1,c_white,c_white)
