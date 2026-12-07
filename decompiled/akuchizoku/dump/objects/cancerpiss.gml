// object cancerpiss (index 90)
// sprite: sprite133
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.15+random(0.1)
image_index=random(7)
gravity=0.15
gravity_direction=270
image_xscale=4
image_yscale=4
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=8) =====
// --- code action ---
if other.energie>0.5 other.energie-=0.5 else
{
with other
{
energie=0
if !variable_local_exists("dupe") 
{
dupe=1
if instance_number(cancerbaby)<6 instance_create(x,y,cancerbaby) else {repeat (16) {my_id=instance_create(x,y,cancerpiss) my_id.direction=random(360) my_id.speed=2+random(5)}}
}
}
}
if round(random(4))=1 
{
my_id=instance_create(x,y,yellowsmoke)
my_id.gravity_direction=90
my_id.direction=70+random(40)
my_id.speed=1+random(2)
my_id.friction=0.1
my_id.gravity=0.15
}

instance_destroy()
instance_create(x,y,blip)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
