// object civilian (index 10)
// sprite: sprite11
// mask: sprite6
// parent: objective
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
alarm[0]=25
energie=3
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
alarm[0]=100-random(25)
if round(random(1))
{
direction=90*floor(random(4))
speed=round(random(1))*2
if hspeed>0 image_xscale=1 else image_xscale=-1
if speed>0 image_speed=0.2 else image_speed=0
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
depth=-y*(1/16)
if !place_free(x+lengthdir_x(8,direction),y+lengthdir_y(8,direction)) {speed=0 image_speed=0}
if speed=0 image_index=0
if energie<=0
{
global.fail=1
player.alarm[0]=60
sound_play(die)
i=0
repeat (16) instance_create(x,y,blood)
repeat (5)
{
my_id=instance_create(x,y,limbs)
my_id.image_index=i
my_id.direction=18+i*72
my_id.speed=3
i+=1
}
instance_destroy()
}
if hspeed<0 image_xscale=-1 else image_xscale=1
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=0) =====
// --- code action ---
instance_destroy()
instance_create(x,y,soul)
sound_play(pickup)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
global.fail=3
restart_game()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_outline(sprite_index,image_index,x,y)
// --- end code ---
