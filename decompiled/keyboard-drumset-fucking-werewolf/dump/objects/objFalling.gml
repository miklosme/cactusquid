// object objFalling (index 22)
// sprite: sprFalling
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
hspeed=-10
image_speed=0
image_xscale=2
image_yscale=2
smoked=0
shake=0
myx=0
myy=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_index<11 image_index+=0.325 
if image_index>4 and smoked=0 {
smoked=1
shake=15
y=floor((y-336)*(1/64))*64+364
my_id=instance_create(x+80,y+56,objSmoke)
my_id.image_angle=10+random(10)
my_id.image_xscale=3+random(1)
my_id.image_yscale=3
my_id.hspeed=-2
my_id.image_blend=make_color_hsv(15,100,200)
my_id=instance_create(x+80,y+56,objSmoke)
my_id.image_angle=10+random(10)
my_id.image_xscale=3+random(1)
my_id.image_yscale=3
my_id.hspeed=-2
my_id.image_blend=make_color_hsv(15,100,200)
my_id=instance_create(x+80,y+56,objSmoke)
my_id.image_angle=10+random(10)
my_id.image_xscale=3+random(1)
my_id.image_yscale=3
my_id.hspeed=-2
my_id.image_blend=make_color_hsv(15,100,200)
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
depth=100-(y+64)
if shake>0 {
myx=-shake+random(shake*2)
myy=-shake+random(shake*2)
shake-=1
}

draw_sprite_ext(sprite_index,image_index,x+myx,y+myy,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
