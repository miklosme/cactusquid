// object cancerbaby (index 91)
// sprite: cgrow
// mask: sprite135
// parent: player_obj
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.1+random(0.05)
global.done=0
image_xscale=4
image_yscale=4
image_index=1
invincible=160
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if invincible>0 invincible-=1
global.done=0
if speed>4 speed=4
if !keyboard_check(vk_left) and !keyboard_check(vk_right) and !keyboard_check(vk_up) and !keyboard_check(vk_down) and !keyboard_check(ord('X'))
{
if speed>0 speed-=0.2 else speed=0
}
// --- end code ---

// ===== EVENT: collision with cancerbaby (type=4, subtype=91) =====
// --- code action ---
motion_add(point_direction(other.x,other.y,x,y),0.3)
// --- end code ---

// ===== EVENT: collision with enemy_shot (type=4, subtype=9) =====
// --- code action ---
instance_destroy()
dir=0
repeat (12)
{
my_id=instance_create(x,y,yellowsmoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
sound_play(shoot)
repeat (16) {my_id=instance_create(x,y,cancerpiss) my_id.direction=random(360) my_id.speed=2+random(5)}
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=8) =====
// --- code action ---
if other.energie<=0 exit
instance_destroy()
dir=0
repeat (12)
{
my_id=instance_create(x,y,yellowsmoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
sound_play(shoot)
repeat (16) {my_id=instance_create(x,y,cancerpiss) my_id.direction=random(360) my_id.speed=2+random(5)}
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if round(random(2))=0 
{
if image_index<11 or image_index>20
{
my_id=instance_create(x+14,y,cancerpiss)
my_id.direction=0
my_id.speed=6+random(2)
player_create.sh3=1
}
}
// --- end code ---

// ===== EVENT: keyboard X (type=5, subtype=88) =====
// --- code action ---
if global.done=0
{
global.done=1
global.check_x=0
global.check_y=0
with cancerbaby
{
global.check_x+=x
global.check_y+=y
}
with cancerbaby
{
motion_add(point_direction(x,y,global.check_x/instance_number(cancerbaby),global.check_y/instance_number(cancerbaby)),0.2)
}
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

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=cgrow {image_index=11 sprite_index=cbs}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if frac(invincible*0.5)=0 draw_sprite_snap()
// --- end code ---
