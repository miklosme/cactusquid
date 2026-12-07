// object dead (index 3)
// sprite: sprite3
// mask: -1
// parent: -100
// solid=0 visible=1 depth=3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if instance_exists(player)
{
gameplay.level+=0.05
gameplay.my_score+=1
gameplay.merge=1
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(color_get_hue(image_blend),color_get_saturation(image_blend),200+random(55))
image_xscale+=image_xscale*0.1
image_yscale+=image_yscale*0.1
if image_xscale>70 instance_destroy()
direction=point_direction(x,y,320,240)
if point_distance(x,y,320,240)>3 speed=3 else speed=0
image_angle+=image_xscale*0.1
// --- end code ---
