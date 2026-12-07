// object firebullet (index 85)
// sprite: firespr
// mask: -1
// parent: player_shot
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.15+random(0.1)
image_xscale=4
image_yscale=4
damage=0.1
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=8) =====
// --- code action ---
if other.energie>0 other.energie-=damage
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

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_blend=merge_color(c_yellow,c_white,random(1))
draw_sprite_snap()
// --- end code ---
