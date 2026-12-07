// object objCat (index 6)
// sprite: sprCatTransform
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
z=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed>0.5 {image_angle=lengthdir_x(10,(x+y*2)*25) direction+=-1+random(2)}
if point_distance(x,y,objCamera.x,objCamera.y)<30 and speed=0 {
if sprite_index=sprCatTransform {
image_speed=0.2
} else {
speed=2 
direction=point_direction(objCamera.x,objCamera.y,x,y)
sprite_index=sprCatRun
image_speed=0.3
}
}

if point_distance(x,y,objCamera.x,objCamera.y)>80 {
image_speed=0
speed=0
if sprite_index=sprCatRun {
sprite_index=sprCatTransform
image_index=2
} else {
if image_index>0 image_index-=0.2
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=sprCatTransform sprite_index=sprCatRun
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if round(random(1)) draw_set_blend_mode(bm_subtract) else draw_set_blend_mode(bm_add)
draw_sprite_camera(sprite_index,image_index,x,y,z+8,0.4,0.4,0)
draw_set_blend_mode(bm_normal)
// --- end code ---
