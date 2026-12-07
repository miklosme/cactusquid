// object player (index 2)
// sprite: sprPlayer
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-11 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
reload=0
image_blend=c_olive
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(castle) {sprite_index=sprPlayerCheer image_speed=0.1}
if reload>0 reload-=1
// --- end code ---

// ===== EVENT: collision with enemybullet (type=4, subtype=16) =====
// --- code action ---
if !instance_exists(castle) exit

if sprite_index=sprPlayer {with other instance_destroy() sound_play(kill) repeat (5) {my_id=instance_create(x,y,miniexplosion) my_id.image_blend=c_red my_id.image_speed=0.5} instance_destroy()}
// --- end code ---

// ===== EVENT: collision with car (type=4, subtype=14) =====
// --- code action ---
if !instance_exists(castle) exit
instance_destroy()
repeat (5) {my_id=instance_create(x,y,miniexplosion) my_id.image_blend=c_red my_id.image_speed=0.5}
sound_play(kill)
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if !sprite_index=sprPlayer exit
if reload>0 exit
controller.sh1=1 
my_id=instance_create(x+10,y,bullet)
my_id.image_blend=c_orange
my_id.direction=0
my_id.speed=4
reload=8
// --- end code ---

// ===== EVENT: keyboard C (type=5, subtype=67) =====
// --- code action ---
exit
if !sprite_index=sprPlayer exit
if reload>0 exit
my_id=instance_create(x+10,y,grenade)
my_id.my_y=y
reload=40
// --- end code ---

// ===== EVENT: keypress X (type=9, subtype=88) =====
// --- code action ---
sprite_index=sprPlayerLay
// --- end code ---

// ===== EVENT: keyrelease X (type=10, subtype=88) =====
// --- code action ---
sprite_index=sprPlayer
// --- end code ---
