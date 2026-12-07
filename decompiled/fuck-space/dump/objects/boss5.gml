// object boss5 (index 25)
// sprite: sprite30
// mask: -1
// parent: boss
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
reload=0
energie=400
image_speed=0
start_y=160
my_dir=0
start=0
gunreload=30
shoot_dir=0
shoot=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if start=0
{
if y<start_y y+=4 else {start=1 shoot=1 gunreload=30}
}

if start=2 {if reload>0 reload-=1 else start=1}

if start=1 and image_speed=0
{
if shoot=0 
{
if point_distance(x,y,my_x,my_y)>8 
{
x+=lengthdir_x(4,point_direction(x,y,my_x,my_y))
y+=lengthdir_y(4,point_direction(x,y,my_x,my_y))
}
else
{
shoot=1
gunreload=30
}
}
else
{
if gunreload>0 gunreload-=1
else
{
sound_play(boss5_shoot)
my_bull=instance_create(x+lengthdir_x(120,my_dir+270),y+lengthdir_y(120,my_dir+270),enemy_bullet_all_dir)
my_bull.direction=my_dir+270
if my_dir<360 {my_dir+=30 gunreload=6} else {shoot=0 my_dir=0 start=2 reload=60 my_x=random(room_width) my_y=random(room_height)}
}
}
}

if frac(image_index)=0 and image_speed>0
{
instance_create(x-(32*8)+random(64*8),y-(12*8)+random(24*8),explosion)
instance_create(x-(12*8)+random(24*8),y-(12*8)+random(24*8),explosion)
instance_create(x-(12*8)+random(24*8),y-(12*8)+random(24*8),smoke)
instance_create(x-(32*8)+random(64*8),y-(12*8)+random(24*8),smoke)
}

if image_index=15 instance_destroy()
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=1) =====
// --- code action ---
with other {instance_destroy() instance_create(x,y,explosion)}
energie-=1 
if energie<1 image_speed=0.25
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
