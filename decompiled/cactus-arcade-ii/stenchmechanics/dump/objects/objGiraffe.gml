// object objGiraffe (index 47)
// sprite: sprGiraffe
// mask: sprPlayerMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
energie=3
image_speed=0.5
alarm[0]=100+random(100)
hspeed=-4+round(random(1))*8
image_xscale=sign(hspeed)
start_x=x
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if abs(hspeed)>0
{
image_xscale=-1+round(random(1))*2
hspeed=0
image_speed=0.25
sprite_index=sprGiraffeIdle
}
else
{
hspeed=4-round(random(1))*8
image_xscale=sign(hspeed)
image_speed=0.5
sprite_index=sprGiraffe
}
alarm[0]=100+random(100)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<=0
{
dir=0
repeat (32)
{
my_id=instance_create(x-12+random(24),y-64+random(80),objSmoke)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=4+random(4)
my_id.friction=0.25
my_id.depth=-1
}
instance_destroy()
}
if !place_free(x+hspeed*3,y) or place_free(x+hspeed*8,y+1) {hspeed=-hspeed image_xscale=sign(hspeed)}
// --- end code ---

// ===== EVENT: collision with objBullet (type=4, subtype=48) =====
// --- code action ---
my_id=instance_create(other.x+other.image_xscale*20,other.y,objSmoke) my_id.depth=-1
with other instance_destroy()
energie-=1
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if variable_local_exists("start_x")
{
x=start_x
}
if global.exposed=0 or objPlayer.armed=0 visible=0 else visible=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
