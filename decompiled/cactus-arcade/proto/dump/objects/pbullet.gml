// object pbullet (index 7)
// sprite: sprite6
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.5
image_yscale=0.5
image_blend=c_red
// --- end code ---

// ===== EVENT: collision with normal_enemy (type=4, subtype=40) =====
// --- code action ---
if other.energie<=0 exit
if other.size<0.5 exit
instance_destroy()
my_id=instance_create(x,y,miniexplosion)
my_id.image_speed+=0.1+random(0.1)
my_id=instance_create(other.x,other.y,spark)
my_id.direction=225+random(90)
my_id.speed=random(3)
other.energie-=4
global.my_score+=4
if global.ikaruga=1 
{
if image_blend=c_blue and other.bori[0]=1 other.energie-=1
if image_blend=c_red and other.bori[0]=0 other.energie-=1
}
// --- end code ---

// ===== EVENT: collision with forward_enemy (type=4, subtype=22) =====
// --- code action ---
if other.energie<=0 exit
if other.size<0.5 exit
instance_destroy()
my_id=instance_create(other.x,other.y,spark)
my_id.direction=225+random(90)
my_id.speed=random(3)
other.energie-=1
// --- end code ---

// ===== EVENT: collision with rocket_enemy (type=4, subtype=21) =====
// --- code action ---
if other.energie<=0 exit
if other.size<0.5 exit
instance_destroy()
my_id=instance_create(other.x,other.y,spark)
my_id.direction=225+random(90)
my_id.speed=random(3)
other.energie-=1
// --- end code ---

// ===== EVENT: collision with target_enemy (type=4, subtype=17) =====
// --- code action ---
if other.energie<=0 exit
if other.size<0.5 exit
instance_destroy()
my_id=instance_create(other.x,other.y,spark)
my_id.direction=225+random(90)
my_id.speed=random(3)
other.energie-=1
// --- end code ---

// ===== EVENT: collision with laser_enemy (type=4, subtype=14) =====
// --- code action ---
if other.energie<=0 exit
if other.size<0.5 exit
instance_destroy()
my_id=instance_create(other.x,other.y,spark)
my_id.direction=225+random(90)
my_id.speed=random(3)
other.energie-=1
// --- end code ---

// ===== EVENT: collision with small_enemy (type=4, subtype=5) =====
// --- code action ---
if other.energie<=0 exit
if other.size<0.5 exit
instance_destroy()
my_id=instance_create(other.x,other.y,spark)
my_id.direction=225+random(90)
my_id.speed=random(3)
other.energie-=1
// --- end code ---

// ===== EVENT: collision with boss (type=4, subtype=0) =====
// --- code action ---
if other.size<1 exit
if other.energie<=0 exit
instance_destroy()
my_id=instance_create(other.x,other.y,spark)
my_id.direction=225+random(90)
my_id.speed=random(3)
other.energie-=1
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_shading(1)
d3d_set_lighting(0)
d3d_set_hidden(0)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,0,c_white,image_alpha)
draw_set_blend_mode(bm_add)
draw_ellipse_color(x-3,y-5,x+3,y+5,image_blend,c_black,0)
draw_set_blend_mode(bm_normal)
d3d_set_hidden(1)
// --- end code ---
