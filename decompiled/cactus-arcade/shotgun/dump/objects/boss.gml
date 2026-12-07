// object boss (index 25)
// sprite: sprBoss
// mask: -1
// parent: enemy1
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=c64_orange
image_speed=0
reload=0
alarm[0]=45
smoke=100
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if sprite_index=sprDeadBoss exit
alarm[0]=45
if vspeed>0 or instance_exists(screen_clear) exit
hspeed=-1+floor(random(3))
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(screen_clear) or sprite_index=sprDeadBoss {if reload>5 reload=5 if reload>0 reload-=1 else {my_id=instance_create(x-32+random(64),y-32+random(72),trail) my_id.vspeed=-random(2) reload=5} depth=2 hspeed=0 image_speed=0 vspeed=0 gravity=0 exit}
if abs(hspeed)>0 {if !place_free(x+hspeed*2,y) hspeed=-hspeed}
if sign(hspeed)=sign(image_xscale) image_speed=abs(hspeed*0.2) else image_speed=-abs(hspeed*0.2)
if instance_exists(player)
{
if player.x>x image_xscale=1 else image_xscale=-1
if player.y<400 exit
}
if reload>0 reload-=1 else 
{
if hspeed=0
{
reload=45
sound_play(throw)
my_id=instance_create(x+image_xscale*26,y-16,enemygrenade)
my_id.hspeed=8*image_xscale
my_id.vspeed=-1
}
}
// --- end code ---

// ===== EVENT: collision with expl (type=4, subtype=13) =====
// --- code action ---
exit
if other.y>y-40 and other.y<y-23
{
sprite_index=sprDeadBoss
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
}
with other {time=-1}
// --- end code ---

// ===== EVENT: collision with grenade (type=4, subtype=12) =====
// --- code action ---
if other.y>y-40 and other.y<y-23
{
if sprite_index=sprBoss {instance_create(x-8,y-48,key)}
sprite_index=sprDeadBoss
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
}
with other {if alarm[0]>1 alarm[0]=1}
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=5) =====
// --- code action ---
if other.y>y-40 and other.y<y-23
{
if sprite_index=sprBoss {instance_create(x-8,y-48,key)}
sprite_index=sprDeadBoss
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
}
with other {instance_create(x,y,hit) instance_destroy()}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
