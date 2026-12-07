// object explosion (index 5)
// sprite: exp1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
draw_x=0
draw_y=0
if round(random(1)) sprite_index=exp2
subtract=0.02+random(0.03)
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_xscale>0 image_xscale-=subtract else instance_destroy()
image_yscale=image_xscale
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(20))=2 draw_x=0
if round(random(20))=2 draw_y=0
draw_sprite_ext(sprite_index,0+global.inverted*2,x+draw_x,y+draw_y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
