// object objCloud (index 11)
// sprite: sprCloud
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
depth=10-round(random(1))*20
if depth>0 {
image_blend=c_ltgray
image_xscale=2+random(2)
image_yscale=2+random(2)
if x<0 hspeed=2+random(2) else hspeed=-1-random(1)
vspeed=1
} else {
image_xscale=4+random(4)
image_yscale=4+random(4)
if x<0 hspeed=4+random(4) else hspeed=-2-random(2)
vspeed=2
}
image_speed=0

if x<0 x=-sprite_width*image_xscale
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y>room_height instance_destroy()
if x<-sprite_width*image_xscale and hspeed<0 instance_destroy()
if x>room_width and hspeed>0 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x-2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y-2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y+2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x+2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)

draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
