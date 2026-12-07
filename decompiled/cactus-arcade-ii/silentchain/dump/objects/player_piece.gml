// object player_piece (index 0)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
size=1
dead=0
target=0
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed>4 speed=4
if !keyboard_check(vk_up) and !keyboard_check(vk_left) and !keyboard_check(vk_right) and !keyboard_check(vk_down) and !keyboard_check(ord('X'))
{
friction=0.2
}
else friction=0

if x>640 hspeed=-abs(hspeed)
if x<0 hspeed=abs(hspeed)
if y<0 vspeed=abs(hspeed)
if y>480 vspeed=-abs(hspeed)
if reload>0 reload-=1
// --- end code ---

// ===== EVENT: collision with enemy_spike (type=4, subtype=2) =====
// --- code action ---
dead=1
start_size=size
while size>0
{
my_size=random(start_size)
my_id=instance_create(x-random(size/2)+random(size),y-random(size/2)+random(size),splat)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(3)
my_id.size=my_size
my_id.color1=global.the_pcol1
my_id.color2=global.the_pcol2
size-=my_size*0.2
}
sound_play(sound1)
instance_destroy()
// --- end code ---

// ===== EVENT: collision with player_piece (type=4, subtype=0) =====
// --- code action ---
motion_add(point_direction(other.x,other.y,x,y),0.3)
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if reload>0 or instance_number(enemy)=0 exit
if size>0.005 size-=0.005 else instance_destroy()
my_id=instance_create(x,y,shot)
with my_id direction=90-12+random(24)
my_id.speed=size*8
if my_id.speed<4 my_id.speed=4
reload=15-size*6
sound_play(sound0)
// --- end code ---

// ===== EVENT: keyboard X (type=5, subtype=88) =====
// --- code action ---
if instance_exists(player) motion_add(point_direction(x,y,player.x,player.y),0.2)
else
{
global.get_x=0
global.get_y=0
with player_piece
{
global.get_x+=x
global.get_y+=y
}
global.get_x=global.get_x/instance_number(player_piece)
global.get_y=global.get_y/instance_number(player_piece)
motion_add(point_direction(x,y,global.get_x,global.get_y),0.2)
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
motion_add(270,0.2)
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
motion_add(0,0.2)
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
motion_add(90,0.2)
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
motion_add(180,0.2)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if size>0.01 size-=0.002 else instance_destroy()
image_xscale=size
image_yscale=size
draw_circle_color(x,y,size*32,global.the_pcol1,global.the_pcol2,0)
// --- end code ---
