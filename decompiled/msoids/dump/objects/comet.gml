// object comet (index 6)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=1+random(4)
image_yscale=image_xscale
angle_speed=-1+random(2)*10+random(20)
color=gameplay.cometcolor
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if point_distance(x,y,320,240)>1000 instance_destroy()
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=5) =====
// --- code action ---
instance_destroy()
my_id=instance_create(x,y,explosion)
my_id.xspace=image_xscale*100
my_id.yspace=image_yscale*100

if image_xscale>1
{
repeat (2)
{
my_id=instance_create(x,y,comet)
my_id.image_xscale=image_xscale/2
my_id.image_yscale=my_id.image_xscale
my_id.direction=random(360)
my_id.speed=8
}
}
with other instance_destroy()
sound_play(sound0)
global.my_score+=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_angle+=angle_speed
draw_set_color(gameplay.cometcolor)
draw_paint_rectangle_angle_c(0,image_angle,0,4)
// --- end code ---
