// object square (index 7)
// sprite: sq1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
sprite_index=choose(sq1,sq2,sq3,sq4)
rotspeed=-1+random(2)
vspeed=1+random(4)
draw_x=0
draw_y=0
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle+=rotspeed
if image_xscale>1 image_xscale-=0.005
image_yscale=image_xscale
if y>548 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(20))=2 draw_x=0
if round(random(20))=2 draw_y=0
draw_sprite_ext(sprite_index,0+global.inverted*2,x+draw_x,y+draw_y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
