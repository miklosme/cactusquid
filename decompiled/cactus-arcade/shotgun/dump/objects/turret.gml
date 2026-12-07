// object turret (index 33)
// sprite: sprTurret
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_blend=c64_orange
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) {if image_index>0 image_index-=0.25 exit}
if round(player.y*0.25)=(y*0.25) 
{
if point_distance(x,y,player.x,player.y)<100
{
if player.x>x image_xscale=-1 else image_xscale=1
if image_index<10 image_index+=0.5 else 
{
instance_create(x-16*image_xscale,y+4,hit) 
sound_play(shoot) 
with player 
{
instance_destroy()
repeat (8)
{
my_id=instance_create(x-10+random(20),y-10+random(20),blood)
my_id.direction=random(180)
my_id.speed=2+random(3)
}
repeat (3)
{
my_id=instance_create(x-5+random(10),y-5+random(10),hit)
my_id.image_blend=c64_red
}
sound_play(die)
gameplay.alarm[0]=60
}
}
} 
}
else
{
if image_index>0 image_index-=0.25
}
// --- end code ---

// ===== EVENT: collision with expl (type=4, subtype=13) =====
// --- code action ---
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
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=5) =====
// --- code action ---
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
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
