// object water (index 38)
// sprite: sprite21
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=0 image_blend=global.color else image_blend=c_blue
on=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_alpha=pong_start.image_alpha
if y>480 y-=0.5
if on=1 and place_meeting(x,y,walker)
{
with walker instance_destroy()
with board instance_destroy()
with player instance_destroy()
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if on=0 draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha) else draw_sprite_ext(sprite_index,image_index,x,y-2+random(4),image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
