// object bullet (index 33)
// sprite: sprite25
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
speed=8
out=0
sound_player.pgshot=1
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if out=0 
{
sound_player.hitp=1
my_id=instance_create(x,y,blow)
my_id.image_angle=image_angle
my_id.image_blend=image_blend
}
// --- end code ---

// ===== EVENT: collision with piece (type=4, subtype=5) =====
// --- code action ---
if other.energie>0 other.energie-=4 else {with other instance_destroy()}
repeat (3)
{
my_id=instance_create(x,y,spark)
my_id.h=color_get_hue(image_blend)
}
instance_destroy()
other.flash=1
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
out=1
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_blend_mode(bm_add)
draw_my_sprite()
draw_set_blend_mode(bm_normal)
// --- end code ---
