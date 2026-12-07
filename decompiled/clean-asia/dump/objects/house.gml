// object house (index 40)
// sprite: sprite30
// mask: -1
// parent: -100
// solid=0 visible=1 depth=10000 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
width=random(100)
length=random(100)
image_xscale=width/8
image_yscale=length/8
height=0.2+random(0.5)
vspeed=6
// --- end code ---

// ===== EVENT: collision with house (type=4, subtype=40) =====
// --- code action ---
if id>other.id instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_gray)
if y>480+length instance_destroy()
dir=point_direction(320,240,x,y)
my_length=point_distance(x,y,320,240)*height
draw_rectangle(x-width,y-length,x+width,y+length,1)
draw_line(x-width,y-length,x-width+lengthdir_x(my_length,dir),y-length+lengthdir_y(my_length,dir))
draw_line(x+width,y-length,x+width+lengthdir_x(my_length,dir),y-length+lengthdir_y(my_length,dir))
draw_line(x-width,y+length,x-width+lengthdir_x(my_length,dir),y+length+lengthdir_y(my_length,dir))
draw_line(x+width,y+length,x+width+lengthdir_x(my_length,dir),y+length+lengthdir_y(my_length,dir))
draw_rectangle(x+lengthdir_x(my_length,dir)-width,y+lengthdir_y(my_length,dir)-length,x+lengthdir_x(my_length,dir)+width,y+lengthdir_y(my_length,dir)+length,1)
// --- end code ---
