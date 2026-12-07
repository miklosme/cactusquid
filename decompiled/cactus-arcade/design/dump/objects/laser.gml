// object laser (index 15)
// sprite: sprite7
// mask: -1
// parent: -100
// solid=0 visible=1 depth=10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
time=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if !instance_exists(master) {instance_destroy() exit}
image_xscale=200
image_angle=master.angle
image_yscale=0.25+random(0.3)
x=master.x
y=master.y
image_alpha=0.5+random(0.5)
draw_set_blend_mode(bm_add)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_set_blend_mode(bm_normal)
if time>0 time-=1 else instance_destroy()
// --- end code ---
