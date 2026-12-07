// object title (index 47)
// sprite: sprite34
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_alpha=0
my_dir=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if visible=0 exit
if speed=0
{
image_angle=lengthdir_x(10,my_dir)
image_xscale=0.8+abs(lengthdir_x(0.2,my_dir))
image_yscale=image_xscale
my_dir+=2
}
else
{
image_angle+=vspeed*0.25
}
if image_alpha<1 image_alpha+=0.01
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y<-100 
{
instance_destroy()
if !instance_exists(new_area) 
{
instance_create(320,240,player_select)
}
}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if visible=0 or gravity>0 exit
vspeed=3
gravity=0.2
gravity_direction=90
// --- end code ---
