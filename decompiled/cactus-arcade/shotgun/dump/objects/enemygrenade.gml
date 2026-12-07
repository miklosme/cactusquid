// object enemygrenade (index 26)
// sprite: sprGrenade
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
life=200
air=3
image_blend=c64_green
gravity=0.2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if life>0 life-=1 else {
dir=0
repeat (8)
{
my_id=instance_create(x,y,expl)
my_id.direction=dir
my_id.speed=5
dir+=45
}
sound_play(explosion)
instance_destroy()
}
if air>0 and round(random(5-air))=2 instance_create(x,y,trail)
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=1) =====
// --- code action ---
air-=1
move_bounce_solid(0)
speed=speed*0.7
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
