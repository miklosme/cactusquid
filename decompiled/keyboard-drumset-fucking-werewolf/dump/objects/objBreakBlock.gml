// object objBreakBlock (index 7)
// sprite: sprIceblockbreak
// mask: sprBlock
// parent: objBlock
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
angle=-15+random(30)
my_x=0
my_y=0
image_index=x*(1/32)
image_speed=0.15
blocky=y
on=0
image_xscale=2
image_yscale=2
sprite_index=choose(sprIceblock01,sprIceblock02,sprIceblockbreak,sprIceblockspike)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
instance_destroy()
repeat (12) {
my_id=instance_create(x+random(32),y+random(32),objIceSmoke)
my_id.direction=point_direction(x+16,y+16,my_id.x,my_id.y)
my_id.speed=1+random(2)
my_id.image_angle=my_id.direction
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---

if y>room_height+64 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x+my_x+16-on+random(on*2),blocky+my_y+12-on+random(on*2),image_xscale,image_yscale,angle,image_blend,image_alpha)
my_x+=0.2-random(0.4)
my_y+=0.2-random(0.4)
if round(random(30))=2 my_x=0
if round(random(30))=2 my_y=0
if on>0 {
on+=0.1
angle+=-1+random(2)
}
// --- end code ---
