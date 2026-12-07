// object player (index 1)
// sprite: sprite1
// mask: -1
// parent: -100
// solid=1 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_id=-1
reload=50
dir=random(360)
temp=my_id
my_id=instance_create(x,y,bullet)
first=my_id
my_id.my_id=temp
my_id.direction=dir
my_id.speed=3+random(4)
my_id.bomb=1
dir+=360/15
repeat (13)
{
temp=my_id
my_id=instance_create(x,y,bullet)
my_id.my_id=temp
my_id.direction=dir
my_id.speed=3+random(4)
my_id.bomb=1
dir+=360/15
}
temp=my_id
my_id=instance_create(x,y,bullet)
my_id.my_id=temp
my_id.direction=dir
my_id.speed=3+random(4)
my_id.bomb=1
first.my_id=my_id
dir+=360/15
reload=-50
my_id=-1
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
dir=random(360)
temp=my_id
my_id=instance_create(x,y,bullet)
first=my_id
my_id.my_id=temp
my_id.direction=dir
my_id.speed=3+random(4)
my_id.bomb=1
dir+=360/15
repeat (13)
{
temp=my_id
my_id=instance_create(x,y,bullet)
my_id.my_id=temp
my_id.direction=dir
my_id.speed=3+random(4)
my_id.bomb=1
dir+=360/15
}
temp=my_id
my_id=instance_create(x,y,bullet)
my_id.my_id=temp
my_id.direction=dir
my_id.speed=3+random(4)
my_id.bomb=1
first.my_id=my_id
dir+=360/15
reload=50
my_id=-1
create_letters()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
if reload<0 reload+=1
if speed>4 speed=4
if !keyboard_check(ord('A')) and !keyboard_check(ord('W')) and !keyboard_check(ord('S')) and !keyboard_check(ord('D'))
{
if speed>0 speed-=0.2 else speed=0
}
image_angle+=5
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=6) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: keyboard W (type=5, subtype=87) =====
// --- code action ---
motion_add(90,0.2)
// --- end code ---

// ===== EVENT: keyboard S (type=5, subtype=83) =====
// --- code action ---
motion_add(270,0.2)
// --- end code ---

// ===== EVENT: keyboard D (type=5, subtype=68) =====
// --- code action ---
motion_add(0,0.2)
// --- end code ---

// ===== EVENT: keyboard A (type=5, subtype=65) =====
// --- code action ---
motion_add(180,0.2)
// --- end code ---

// ===== EVENT: mouse global_left_released (type=6, subtype=56) =====
// --- code action ---
temp=my_id
my_id=instance_create(x,y,bullet)
my_id.my_id=temp
my_id.direction=point_direction(x,y,mouse_x,mouse_y)
my_id.speed=6
reload=10
my_id=-1
// --- end code ---

// ===== EVENT: mouse global_right_button (type=6, subtype=51) =====
// --- code action ---
if reload=0
{
dir=random(360)
temp=my_id
my_id=instance_create(x,y,bullet)
first=my_id
my_id.my_id=temp
my_id.direction=dir
my_id.speed=3+random(4)
my_id.bomb=1
dir+=360/15
repeat (13)
{
temp=my_id
my_id=instance_create(x,y,bullet)
my_id.my_id=temp
my_id.direction=dir
my_id.speed=3+random(4)
my_id.bomb=1
dir+=360/15
}
temp=my_id
my_id=instance_create(x,y,bullet)
my_id.my_id=temp
my_id.direction=dir
my_id.speed=3+random(4)
my_id.bomb=1
first.my_id=my_id
dir+=360/15
reload=50
my_id=-1
}
// --- end code ---

// ===== EVENT: mouse global_left_button (type=6, subtype=50) =====
// --- code action ---
if reload=0
{
temp=my_id
my_id=instance_create(x,y,bullet)
my_id.my_id=temp
my_id.direction=point_direction(x,y,mouse_x,mouse_y)
my_id.speed=6
reload=10
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if reload>0 and instance_exists(my_id) {draw_line_width(x,y,my_id.x,my_id.y,reload*2)}
with bullet draw_sprite_ext(sprite_index,image_index,x,y,0.5+width*0.05,0.5+width*0.05,player.image_angle,c_red,1)
draw_sprite_ext(sprite_index,image_index,x,y,0.5+reload*0.01,0.5+reload*0.01,image_angle,image_blend,image_alpha)
// --- end code ---
