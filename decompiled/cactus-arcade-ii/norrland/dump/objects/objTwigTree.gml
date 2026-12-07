// object objTwigTree (index 75)
// sprite: sprDeadTree
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4+random(2)
image_yscale=5+random(2)
image_blend=make_color_hsv(20,100,170)
move_contact_solid(270,-1)
current_twig=1
i=1
repeat (6) {
my_id=instance_create(x,y,objTwig)
my_id.image_index=i
my_id.image_xscale=image_xscale
my_id.image_yscale=image_yscale
my_id.image_blend=image_blend
my_id.parent=id
i+=1
}
shake=0
image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
color=image_blend
shake_x=-shake+random(shake*2)
x+=shake_x
x-=image_xscale
y-=image_xscale
image_blend=c_black
draw_snap()
image_blend=color
y+=image_xscale
x+=image_xscale
draw_snap()
x-=shake_x
if shake>0 shake-=1
// --- end code ---
