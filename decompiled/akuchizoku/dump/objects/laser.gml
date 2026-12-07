// object laser (index 62)
// sprite: laserspr
// mask: -1
// parent: player_shot
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=20
image_yscale=4
image_speed=0.5
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=8) =====
// --- code action ---
if other.sprite_index=sprite28 {if !instance_exists(boss) {my_id=instance_create(other.x,other.y,bullet) my_id.hspeed=100000}}
if room=room4 
{
if other.energie>0 other.energie-=0.1
}
else
{
if other.energie>0 other.energie-=1
}
with other
{
if variable_local_exists("alpha")
{
if alpha<=0 alpha=1
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if instance_exists(master)
{
x=master.x+54
y=master.y-4
}
sprite_index=laserspr
draw_sprite_snap()
image_xscale=4
sprite_index=buildspr
draw_sprite_snap()
sprite_index=laserspr
image_xscale=20
// --- end code ---
