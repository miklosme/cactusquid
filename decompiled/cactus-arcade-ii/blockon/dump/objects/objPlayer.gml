// object objPlayer (index 4)
// sprite: sprPlayerStill
// mask: mskPlayer
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.23
image_blend=make_color_rgb(255,85,85)
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if objEditor.on=1 objEditor.on=4
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !keyboard_check(ord('A')) and !keyboard_check(ord('D')) sprite_index=sprPlayerStill
if place_free(x,y+1)
{
gravity=0.1
sprite_index=sprPlayerAir
}
else
{
gravity=0
}
if vspeed>4 vspeed=4
// --- end code ---

// ===== EVENT: collision with objHazard (type=4, subtype=8) =====
// --- code action ---
if other.visible=0 exit
sound_play(die)
dir=0
repeat (8)
{
my_id=instance_create(x,y+8,objParticle)
my_id.direction=dir
my_id.speed=1
dir+=45
}
instance_destroy()
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=1) =====
// --- code action ---
move_contact_solid(direction,speed)
vspeed=0
sprite_index=sprPlayerStill
// --- end code ---

// ===== EVENT: keyboard D (type=5, subtype=68) =====
// --- code action ---
if place_free(x+2,y) x+=2
if gravity=0 sprite_index=sprPlayer
image_yscale=1
// --- end code ---

// ===== EVENT: keyboard A (type=5, subtype=65) =====
// --- code action ---
if place_free(x-2,y) x-=2
if gravity=0 sprite_index=sprPlayer
image_xscale=-1
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: keypress W (type=9, subtype=87) =====
// --- code action ---
if !place_free(x,y+1) vspeed=-3.5
// --- end code ---

// ===== EVENT: keyrelease W (type=10, subtype=87) =====
// --- code action ---
if vspeed<0 vspeed=vspeed*0.5
// --- end code ---
