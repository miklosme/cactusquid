// object transparent (index 9)
// sprite: -1
// mask: -1
// parent: pointable
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) exit
if player.image_blend=image_blend solid=0 else solid=1
if hit=1
{
if image_xscale>0 image_xscale-=0.01 else instance_destroy()
image_angle-=10
image_yscale=image_xscale
}
if round(random(5))=1 image_alpha=0.25+random(0.5)
// --- end code ---
