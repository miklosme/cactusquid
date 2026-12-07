// object glow_trail (index 23)
// sprite: glow_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if scale>0 scale-=0.01 else instance_destroy()
draw_set_blend_mode(bm_add)
draw_sprite_scale_angle(sprite_index,scale,random(360))
draw_set_blend_mode(bm_normal)
// --- end code ---
