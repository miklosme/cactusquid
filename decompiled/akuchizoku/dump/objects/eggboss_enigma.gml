// object eggboss_enigma (index 123)
// sprite: sprite176
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0.2
open=0
my_y=0
my_y2=0
my_dir=0
alarm[0]=100
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
open=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if open=1
{
if my_y2<32 my_y2+=1
}
else
{
if my_y2>0 my_y2-=1
}

y=my_y-my_y2+lengthdir_x(12,my_dir)
eggboss_top.y=y-my_y2*2
eggboss_bottom.y=my_y+lengthdir_x(12,my_dir)
my_dir+=2

if round(random(7))=1 and open=1 {my_id=instance_create(x-48+random(96),y-48+random(96),bblip) my_id.depth=1}
// --- end code ---

// ===== EVENT: collision with player_obj (type=4, subtype=48) =====
// --- code action ---
if !instance_exists(level1_end) {SS_StopSound(global.song2) sound_play(warpsnd) instance_create(x,y,level1_end)}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if open=1 draw_sprite_snap()
// --- end code ---
