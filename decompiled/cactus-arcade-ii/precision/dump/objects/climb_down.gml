// object climb_down (index 8)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
move_contact_solid(270,4)
image_index=1
image_speed=0.22
alarm[0]=15
hspeed=(instance_nearest(x,y,ladder).x+8-x)/15
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
sprite_index=sprite18
vspeed=1
hspeed=0
image_speed=0.25
x-=12
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
background_x[0]-=1
background_x[1]-=2
if y>room_height+4 
{
if room=room_last {if !instance_exists(GameOver) instance_create(x,y,GameOver)} else room_goto_next()
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,1,0,global.mixcolor,1)
// --- end code ---
