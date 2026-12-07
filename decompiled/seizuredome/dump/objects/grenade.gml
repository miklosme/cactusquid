// object grenade (index 39)
// sprite: sprite29
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(360)
friction=0.5
life=180
image_xscale=2+random(0.5)
image_yscale=image_xscale
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if life>0 life-=1 else 
{
instance_destroy()
sound_play(explode2)
dir=random(360)
repeat (10)
{
my_id=instance_create(x,y,flame)
my_id.direction=dir
my_id.speed=8+random(4)
my_id.image_xscale=5
my_id.image_yscale=5
dir+=36
my_id.life=15
}
}
image_angle+=hspeed
// --- end code ---

// ===== EVENT: collision with ball (type=4, subtype=12) =====
// --- code action ---
direction=point_direction(other.x,other.y,x,y)
speed=speed*0.75
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=10) =====
// --- code action ---
instance_destroy()
sound_play(explode2)
dir=random(360)
repeat (10)
{
my_id=instance_create(x,y,flame)
my_id.direction=dir
my_id.speed=8+random(4)
my_id.image_xscale=5
my_id.image_yscale=5
dir+=36
my_id.life=15
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
