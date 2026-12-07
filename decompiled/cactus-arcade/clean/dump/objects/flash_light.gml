// object flash_light (index 53)
// sprite: sprite47
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.3+random(0.7)
image_yscale=image_xscale
vspeed=image_xscale*5
depth=260-255*image_xscale
rot_speed=-1+round(random(1))*2
rot_speed=rot_speed*random(3)
my_color=make_color_hsv(random(255),255,255)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>800 instance_destroy()
image_angle+=rot_speed
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_blend_mode(bm_add)
draw_triangle_color(x+lengthdir_x(48*image_xscale,image_angle),y+lengthdir_y(48*image_xscale,image_angle),x+lengthdir_x(360*image_xscale,image_angle-15),y+lengthdir_y(360*image_xscale,image_angle-15),x+lengthdir_x(360*image_xscale,image_angle+15),y+lengthdir_y(360*image_xscale,image_angle+15),my_color,c_black,c_black,0)
draw_triangle_color(x+lengthdir_x(48*image_xscale,image_angle-180),y+lengthdir_y(48*image_xscale,image_angle-180),x+lengthdir_x(360*image_xscale,image_angle-15-180),y+lengthdir_y(360*image_xscale,image_angle-15-180),x+lengthdir_x(360*image_xscale,image_angle+15-180),y+lengthdir_y(360*image_xscale,image_angle+15-180),my_color,c_black,c_black,0)
draw_set_blend_mode(bm_normal)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
