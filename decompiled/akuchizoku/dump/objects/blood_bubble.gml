// object blood_bubble (index 110)
// sprite: sprite160
// mask: -1
// parent: enemy_shot
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_dir=random(360)
image_speed=0
ispeed=0.1+random(0.15)
sway=1+random(1)
image_xscale=4
image_yscale=4
gravity_direction=90
gravity=0.1-random(0.05)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if hspeed>0.2 hspeed-=0.1 else {if hspeed<0 hspeed+=0.1 else hspeed=0}
if vspeed<-4 vspeed=-4
if image_index<4 {image_index+=ispeed exit}
x+=lengthdir_x(sway,my_dir)
my_dir+=2
// --- end code ---

// ===== EVENT: collision with player_shot (type=4, subtype=112) =====
// --- code action ---
instance_destroy()
instance_create(x,y,blood_splat)
with other instance_destroy()
// --- end code ---

// ===== EVENT: collision with missile (type=4, subtype=7) =====
// --- code action ---
instance_destroy()
instance_create(x,y,blood_splat)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
