// object box (index 26)
// sprite: sprite19
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_dir=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
factor=1
my_x1=x-48+lengthdir_x(point_distance(x-48,y-32,320,300)*(0.075*factor),point_direction(320,300,x-48,y-32))
my_y1=y-32+lengthdir_y(point_distance(x-48,y-32,320,300)*(0.05*factor),point_direction(320,300,x-48,y-32))
my_x2=x+48+lengthdir_x(point_distance(x+48,y+32,320,300)*(0.075*factor),point_direction(320,300,x+48,y+32))
my_y2=y+32+lengthdir_y(point_distance(x+48,y+32,320,300)*(0.05*factor),point_direction(320,300,x+48,y+32))
my_x3=x-48+lengthdir_x(point_distance(x-48,y+32,320,300)*(0.075*factor),point_direction(320,300,x-48,y+32))
my_y3=y+32+lengthdir_y(point_distance(x-48,y+32,320,300)*(0.05*factor),point_direction(320,300,x-48,y+32))
my_x4=x+48+lengthdir_x(point_distance(x+48,y-32,320,300)*(0.075*factor),point_direction(320,300,x+48,y-32))
my_y4=y-32+lengthdir_y(point_distance(x+48,y-32,320,300)*(0.05*factor),point_direction(320,300,x+48,y-32))
draw_set_color(c_white)
draw_line(my_x1,my_y1,x-48,y-32)
draw_line(my_x2,my_y2,x+48,y+32)
draw_line(my_x3,my_y3,x-48,y+32)
draw_line(my_x4,my_y4,x+48,y-32)
draw_rectangle(x-48,y-32,x+48,y+32,1)
draw_set_color(c_black)
draw_rectangle(my_x1,my_y1,my_x2,my_y2,0)
draw_set_color(c_white)
draw_rectangle(my_x1,my_y1,my_x2,my_y2,1)
draw_rectangle(my_x1+6,my_y1+6,my_x2-6,my_y2-6,1)
draw_rectangle(my_x1+8,my_y1+8,my_x2-8,my_y2-8,1)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_sprite(sprite_index,image_index,x,my_y1+12)
draw_set_halign(fa_left)
if y<632 y+=2 else instance_destroy()
// --- end code ---
