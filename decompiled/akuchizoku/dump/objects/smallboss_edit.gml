// object smallboss_edit (index 175)
// sprite: smallboss_spr1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
master=-1032
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if sprite_index=smallboss_spr1
{
if round(random(2))=0 {my_id=instance_create(x+14*4,y+63*4,crazysmoke) my_id.direction=180-random(40) my_id.speed=3+random(1)}
}

if sprite_index=smallboss_spr2
{
if round(random(2))=0 {my_id=instance_create(x+13*4,y+63*4,crazysmoke) my_id.direction=180-random(40) my_id.speed=3+random(1)}
}

if sprite_index=smallboss_spr3
{
if round(random(2))=0 {my_id=instance_create(x+10*4,y+63*4,crazysmoke) my_id.direction=180-random(40) my_id.speed=3+random(1)}
}

if sprite_index=bigboss_spr1
{
if round(random(2))=0 {my_id=instance_create(x+7*4,y+78*4,crazysmoke) my_id.direction=180-random(40) my_id.speed=3+random(1)}
if round(random(2))=0 {my_id=instance_create(x+60*4,y+78*4,crazysmoke) my_id.direction=180-random(40) my_id.speed=3+random(1)}
}

if sprite_index=bigboss_spr2
{
if round(random(2))=0 {my_id=instance_create(x+4*4,y+78*4,crazysmoke) my_id.direction=180-random(40) my_id.speed=3+random(1)}
if round(random(2))=0 {my_id=instance_create(x+60*4,y+78*4,crazysmoke) my_id.direction=180-random(40) my_id.speed=3+random(1)}
}
// --- end code ---

// ===== EVENT: mouse right_button (type=6, subtype=1) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if instance_exists(master)
{
x=master.x+my_x
y=master.y+my_y
}
else hspeed=-3
if x<-300 instance_destroy()
image_blend=merge_color(c_white,background_color,0.2)
draw_sprite_snap()
// --- end code ---
