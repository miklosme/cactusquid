// object shot (index 8)
// sprite: sprite1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
dangerous=0
out=0
my_color1=c_white
my_color2=make_color_hsv(random(255),255,255)
color=0
attract=0
if !instance_exists(player2)
{
gravity_direction=90
gravity=0.05+random(0.05)
}
if instance_number(object_index)>150 {out=1 visible=0 alarm[0]=2}
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if out=0 
{
sound_player.hitp=1
my_id=instance_create(x,y,blow)
my_id.image_angle=image_angle
my_id.image_blend=image_blend
}
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if dangerous=1 exit
if attract=1 and instance_exists(player1)
{
motion_add(point_direction(x,y,player1.x,player1.y),0.5)
if speed>6 speed=6
image_angle=direction
if color<0.99 color+=0.01
image_blend=merge_color(my_color1,my_color2,color)
}
// --- end code ---

// ===== EVENT: keyboard X (type=5, subtype=88) =====
// --- code action ---
if !instance_exists(player1) exit
if dangerous=1 or attract=1 or player1.vspeed>0 or sound_player.debris>=100 exit
{
sound_player.debris+=1
attract=1
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x<-60 or y<-60 or x>700 or y>550 {out=1 instance_destroy()}
// --- end code ---

// ===== EVENT: keyrelease X (type=10, subtype=88) =====
// --- code action ---
attract=0
if !instance_exists(player1) exit
if dangerous=1 exit
if point_distance(x,y,player1.x,player1.y)<100
{
attract=0
dangerous=1
direction=90-15+random(30)
speed=10+random(2)
gravity=0
}
// --- end code ---
