// object bg (index 8)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=9 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(30))=2 instance_create(random(640),-64,square)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
with square
{
draw_sprite_ext(sprite_index,1+global.inverted*2,x+draw_x,y+draw_y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
// --- end code ---
