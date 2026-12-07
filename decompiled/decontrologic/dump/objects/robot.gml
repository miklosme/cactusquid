// object robot (index 15)
// sprite: robot_spr
// mask: black_big_spr
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
moving=0
my_angle=90
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
global.robot_x=320-x
if moving>0 global.robot_index=moving
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if moving=0 or moving=4
{
my_angle=270
if place_free(x,y+2) y+=2
image_index+=0.4
moving=4
}
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if moving=0 or moving=1
{
my_angle=0
if place_free(x+2,y) x+=2
image_index+=0.4
moving=1
}
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if moving=0 or moving=2
{
my_angle=90
if place_free(x,y-2) y-=2
image_index+=0.4
moving=2
}
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if moving=0 or moving=3
{
my_angle=180
if place_free(x-2,y) x-=2
image_index+=0.4
moving=3
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,my_angle,image_blend,image_alpha)
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if global.robot_arm=0 exit
my_id=instance_create(x+lengthdir_x(16,my_angle),y+lengthdir_y(16,my_angle),bullet)
my_id.direction=my_angle
sound_play(shoot)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
room=computer_screen
// --- end code ---

// ===== EVENT: keyrelease down (type=10, subtype=40) =====
// --- code action ---
if moving=4 moving=0
// --- end code ---

// ===== EVENT: keyrelease right (type=10, subtype=39) =====
// --- code action ---
if moving=1 moving=0
// --- end code ---

// ===== EVENT: keyrelease up (type=10, subtype=38) =====
// --- code action ---
if moving=2 moving=0
// --- end code ---

// ===== EVENT: keyrelease left (type=10, subtype=37) =====
// --- code action ---
if moving=3 moving=0
// --- end code ---
