// object small_drone (index 44)
// sprite: sprite2
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[1]=2
start=0
alarm[0]=200
wait=1
image_speed=0.2
reload=100
alarm[3]=8
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
i=0
repeat pieces
{
if instance_exists(my_i[i])
{
with my_i[i] {out=1 instance_destroy()}
}
i+=1
}
// --- end code ---

// ===== EVENT: alarm[3] (type=2, subtype=3) =====
// --- code action ---
start=2
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
my_i[0]=instance_create(x+-12,y+-12,sblock)
my_i[1]=instance_create(x+12,y+12,sblock)
my_i[2]=instance_create(x+12,y+-12,sblock)
my_i[3]=instance_create(x+-12,y+12,sblock)
pieces=4
i=0
repeat pieces
{
my_i[i].target=id
my_i[i].energie=3
my_i[i].image_blend=c_silver
my_i[i].my_color=c_silver
my_i[i].visible=0
i+=1
}
my_dir=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
wait=0
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if wait=0 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
/*
if reload>0 reload-=1 else
{
reload=90
sound_player.pgshot=1
instance_create(x,y+16,regular_bullet)
}
*/

if start=0 exit
my_dir+=1
i=0
dead=0
repeat pieces
{
if instance_exists(my_i[i])
{
my_i[i].x=x+lengthdir_x(my_i[i].dist,my_i[i].dir+my_dir)
my_i[i].y=y+lengthdir_y(my_i[i].dist,my_i[i].dir+my_dir)
my_i[i].image_angle=my_dir
my_i[i].visible=0
with my_i[i] draw_my_sprite()
}
else dead+=1
i+=1
}
if dead=pieces 
{
if image_xscale>0 image_xscale-=0.05 else instance_destroy()
image_yscale=image_xscale
}
// --- end code ---
