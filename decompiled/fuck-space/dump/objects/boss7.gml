// object boss7 (index 34)
// sprite: sprite29
// mask: -1
// parent: boss
// solid=0 visible=1 depth=-101 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
start_y=160
start=0
image_xscale=8
image_yscale=8
energie=500
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if start=0
{
if y<start_y y+=4 else {start=1 reload=0}
}

if start=1 and image_speed=0
{
if point_distance(x,y,my_x,my_y)>8 
{
x+=lengthdir_x(8,point_direction(x,y,my_x,my_y))
y+=lengthdir_y(8,point_direction(x,y,my_x,my_y))
}
else
{
my_x=random(room_width) 
my_y=random(room_height)
}
}

if reload>0 reload-=1 
else 
{
bull1=instance_create(x,y+112,enemy_bullet_all_dir)
bull2=instance_create(x,y+112,enemy_bullet_all_dir)
bull3=instance_create(x,y+112,enemy_bullet_all_dir)
bull4=instance_create(x,y+112,enemy_bullet_all_dir)
bull1.direction=250
bull2.direction=265
bull3.direction=275
bull4.direction=290
reload=25
sound_play(boss_shoot)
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
