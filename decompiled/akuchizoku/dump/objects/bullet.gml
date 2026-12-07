// object bullet (index 4)
// sprite: bullet_spr
// mask: -1
// parent: player_shot
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=random(10)
image_speed=0
image_xscale=8
image_yscale=4
damage=1
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=8) =====
// --- code action ---
instance_destroy()
instance_create(x,y,blip)
if other.energie>0 other.energie-=damage
with other
{
if variable_local_exists("alpha")
{
if alpha<=0 alpha=1
}
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(30+random(20),random(255),255)
draw_sprite_snap()
// --- end code ---
