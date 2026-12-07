// object enemy1 (index 4)
// sprite: sprite3
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
energie=5
draw_x=0
draw_y=0
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---

if energie<=0
{
if gameplay.alarm[0]=40 or gameplay.alarm[0]=20
{
repeat (16)
{
my_id=instance_create(x-24+random(48),y-24+random(48),explosion)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(4)
}
sound_play(pow)
instance_destroy()
}
}
if instance_exists(player) motion_add(point_direction(x,y,player.x,player.y),0.2) else motion_add(image_angle,0.2)
if speed>4 speed-=0.3
if instance_exists(player) image_angle=point_direction(x,y,player.x,player.y)
my_id=instance_create(x+lengthdir_x(16,image_angle-180),y+lengthdir_y(16,image_angle-180),explosion)
my_id.direction=image_angle-180-10+random(20)
my_id.sprite_index=exp1
my_id.image_xscale-=0.2+random(0.5)
my_id.speed=1+random(3)
my_id.depth=2
// --- end code ---

// ===== EVENT: collision with enemy1 (type=4, subtype=4) =====
// --- code action ---
motion_add(point_direction(other.x,other.y,x,y),0.5)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if !instance_exists(player) instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(20))=2 draw_x=0
if round(random(20))=2 draw_y=0
draw_sprite_ext(sprite_index,global.inverted,x+draw_x,y+draw_y,image_xscale,image_yscale,image_angle-0.1+random(0.2),image_blend,image_alpha)
// --- end code ---
