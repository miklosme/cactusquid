// object ghost_banana (index 21)
// sprite: sprite23
// mask: -1
// parent: temp
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(360)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(10))=1 image_angle+=1-random(2)
if !instance_exists(tedfuzz) exit
if point_distance(x,y,tedfuzz.x,tedfuzz.y)>180 {image_xscale=1 image_yscale=1}
else
{if point_distance(x,y,tedfuzz.x,tedfuzz.y)>80 {image_xscale=(point_distance(x,y,tedfuzz.x,tedfuzz.y)-80)/100 image_alpha=1} else {image_xscale=1 image_alpha=0} image_yscale=image_xscale}
// --- end code ---
