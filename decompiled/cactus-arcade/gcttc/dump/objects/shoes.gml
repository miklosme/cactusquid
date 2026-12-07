// object shoes (index 17)
// sprite: sprite9
// mask: -1
// parent: pointable
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
start_x=x
start_y=y
x=1456
y=1248
my_dir=0
my_y=y
my_text="It's my shoes!"
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) exit
if y=start_y
{
image_angle=0
}
else
{
image_angle=lengthdir_x(10,my_dir)
y=my_y+lengthdir_y(5,my_dir)
my_dir+=2
}
if vspeed<0
{
if round(random(4)) instance_create(x-16+random(32),y-8,particle)
}
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=0) =====
// --- code action ---
if y=start_y exit
if visible=1
{
the_soul.message=15
dir=0
repeat (36)
{
my_i=instance_create(x,y,particle)
my_i.direction=dir
my_i.speed=1+random(2)
dir+=10
}
y=start_y
x=start_x
}
// --- end code ---
