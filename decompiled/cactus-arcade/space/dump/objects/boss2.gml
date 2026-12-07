// object boss2 (index 11)
// sprite: sprite11
// mask: -1
// parent: boss
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
reload=0
energie=80
image_speed=0
start_x=x
my_dir=90
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y<160 y+=4 else
{
if reload>0 reload-=1 else 
{
if image_speed=0
{
instance_create(x-(3*8),y+16*8,enemy_bullet)
instance_create(x+(6*8),y+16*8,enemy_bullet)
instance_create(x-(6*8),y+16*8,enemy_bullet)
instance_create(x+(3*8),y+16*8,enemy_bullet)
sound_play(boss_shoot)
reload=60
}
}
}
x=start_x+lengthdir_x(96,my_dir)
if image_speed=0 my_dir+=4
if frac(image_index)=0 and image_speed>0
{
instance_create(x-(32*8)+random(64*8),y-(12*8)+random(24*8),explosion)
instance_create(x-(12*8)+random(24*8),y-(12*8)+random(24*8),explosion)
instance_create(x-(12*8)+random(24*8),y-(12*8)+random(24*8),smoke)
instance_create(x-(32*8)+random(64*8),y-(12*8)+random(24*8),smoke)
}
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=1) =====
// --- code action ---
with other {instance_destroy() instance_create(x,y,explosion)}
energie-=1 
if energie<1 image_speed=0.25
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_index=15 
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
