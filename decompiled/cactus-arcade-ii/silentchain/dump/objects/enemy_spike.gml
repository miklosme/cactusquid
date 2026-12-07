// object enemy_spike (index 2)
// sprite: sprite1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
anglespeed=0.2+random(2)
if round(random(1)) anglespeed=-anglespeed
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle+=anglespeed
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=1) =====
// --- code action ---
if speed>0 
{
with other 
{
spike.speed=size*3 spike.anglespeed=0 spike.direction=spike.image_angle 
start_size=size
while size>0
{
my_size=random(start_size)
my_id=instance_create(x-random(size/2)+random(size),y-random(size/2)+random(size),splat)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(3)
my_id.size=my_size
my_id.color1=color1
my_id.color2=color2
size-=my_size*0.2
}
sound_play(sound1)
gameplay.kills+=1+instance_number(player_piece)
instance_destroy()
}
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if !instance_exists(target) instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if instance_exists(target)
{
x=target.x
y=target.y
}
draw_set_color(make_color_hsv(random(20),200+random(20),155+random(100)))
draw_arrow(x,y,x+lengthdir_x(size*48,image_angle),y+lengthdir_y(size*48,image_angle),4)
// --- end code ---
