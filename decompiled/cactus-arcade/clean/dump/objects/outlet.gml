// object outlet (index 112)
// sprite: sprite98
// mask: -1
// parent: -100
// solid=0 visible=1 depth=4 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=bg_lay.image_blend
my_dir=random(360)
dir_change=3-(round(random(1))*6)
my_y=960
energie=50
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=bg_lay.image_blend
y=my_y+5+lengthdir_x(5,my_dir)
my_dir+=dir_change
if round(random(10))=1 
{
my_id=instance_create(x-24+random(48),y-28,shot)
my_id.image_blend=image_blend
my_id.depth=5
my_id.vspeed=-3
}
if my_y>480 my_y-=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(color_get_hue(bg_lay.image_blend),200,150+random(75))
color=make_color_hsv(random(255),random(100),75+random(30))
draw_set_blend_mode(bm_add)
draw_rectangle_color(x-32,y,x+32,y-480,c_black,c_black,color,color,0)
draw_set_blend_mode(bm_normal)
draw_my_sprite()
// --- end code ---
