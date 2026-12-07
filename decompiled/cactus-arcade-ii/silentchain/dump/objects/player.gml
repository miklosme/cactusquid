// object player (index 6)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
size=0
dead=0
target=0
image_xscale=0.5
image_yscale=0.5
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed>4 speed=4
if !keyboard_check(vk_up) and !keyboard_check(vk_left) and !keyboard_check(vk_right) and !keyboard_check(vk_down)
{
friction=0.2
}
else friction=0

if x>640 hspeed=-abs(hspeed)
if x<0 hspeed=abs(hspeed)
if y<0 vspeed=abs(hspeed)
if y>480 vspeed=-abs(hspeed)
// --- end code ---

// ===== EVENT: collision with enemy_spike (type=4, subtype=2) =====
// --- code action ---
if size<0.5 exit
dead=1
start_size=size
while size>0
{
my_size=random(start_size*0.5)
my_id=instance_create(x-random(size/2)+random(size),y-random(size/2)+random(size),splat)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(3)
my_id.size=my_size
my_id.color2=global.the_pcol2
my_id.color1=global.the_pcol1
size-=my_size*0.2
}
sound_play(sound1)
instance_destroy()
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
if size<0.5 size+=0.005
draw_circle_color(x,y,size*32,global.the_pcol1,global.the_pcol2,0)
draw_circle_color(x,y,size*16,global.the_pcol1,global.the_pcol2,0)
// --- end code ---
