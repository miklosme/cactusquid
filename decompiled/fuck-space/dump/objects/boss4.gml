// object boss4 (index 23)
// sprite: sprite17
// mask: -1
// parent: boss
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
reload=0
energie=120
image_speed=0
start_x=x
my_dir=90
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if start_y<200 start_y+=4
if image_speed=0 my_dir+=2
x=320+lengthdir_x(224,my_dir)
y=start_y+lengthdir_y(192,my_dir)
if frac(image_index)=0 and image_speed>0
{
instance_create(x-(32*8)+random(64*8),y-(12*8)+random(24*8),explosion)
instance_create(x-(12*8)+random(24*8),y-(12*8)+random(24*8),explosion)
instance_create(x-(12*8)+random(24*8),y-(12*8)+random(24*8),smoke)
instance_create(x-(32*8)+random(64*8),y-(12*8)+random(24*8),smoke)
}
if image_index=15 instance_destroy()

if start_y>=200 and image_speed=0
{
if reload>0 reload-=1 else 
{
if image_speed=0
{
instance_create(x-(7*8),y+8*8,enemy_bullet)
instance_create(x+(6*8),y+8*8,enemy_bullet)
bull1=instance_create(x-(16*8),y-4*8,enemy_bullet_hor)
bull2=instance_create(x+(16*8),y-4*8,enemy_bullet_hor)
bull1.hspeed=-16
bull2.hspeed=16
reload=30
sound_play(boss_shoot)
}
}
}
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
