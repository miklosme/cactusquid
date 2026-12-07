// object bossturret (index 95)
// sprite: neckpiece2_spr
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
image_speed=0.25
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if neckboss.turret=1 
{
if frac(image_index)=0
{
sound_play(shortshot)
my_id=instance_create(x+lengthdir_x(20,image_index*360/12),y+lengthdir_y(16,image_index*360/12),small_blood)
my_id.direction=image_index*360/12
my_id.speed=4
my_id=instance_create(x+lengthdir_x(20,image_index*360/12-180),y+lengthdir_y(16,image_index*360/12-180),small_blood)
my_id.direction=image_index*360/12-180
my_id.speed=4
}
}
x=neckboss.x-4
y=neckboss.y+116
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
