// object objBat (index 38)
// sprite: sprBat
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
dir=0
image_xscale=1.5
image_yscale=1.5
image_angle=-2+random(4)
vspeed=-2
image_speed=0.25
target=-12305506
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y<-112 {instance_destroy()
with target instance_destroy()}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x+lengthdir_x(16,dir),y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
if instance_exists(target) {
target.y=y+15*image_yscale
target.x=x+lengthdir_x(16,dir)
}
dir+=8
// --- end code ---
