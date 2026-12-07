// object tank (index 4)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
get_points()
maxreload=0
reload=0
my_id=instance_create(x,y,explosion)
my_id.xspace=image_xscale*100
my_id.yspace=image_yscale*100
sound_play(sound0)
color1=make_color_hsv(random(255),random(255),50+random(215))
color2=make_color_hsv(random(255),random(255),100+random(155))
comspeed=8
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(1))=1 or !instance_exists(comet)
{
dir=random(360)
my_id=instance_create(x+lengthdir_x(900,dir),y+lengthdir_y(900,dir),comet)
my_id.direction=point_direction(x,y,random(640),random(480))
my_id.speed=comspeed
if comspeed<15 comspeed+=0.01
}
if reload>0 reload-=1
// --- end code ---

// ===== EVENT: collision with comet (type=4, subtype=6) =====
// --- code action ---
instance_destroy()
my_id=instance_create(x,y,explosion)
my_id.xspace=image_xscale*100
my_id.yspace=image_yscale*100
sound_play(sound0)
// --- end code ---

// ===== EVENT: keyboard W (type=5, subtype=87) =====
// --- code action ---
if y-12>0 y-=12
// --- end code ---

// ===== EVENT: keyboard S (type=5, subtype=83) =====
// --- code action ---
if y+12<480 y+=12
// --- end code ---

// ===== EVENT: keyboard D (type=5, subtype=68) =====
// --- code action ---
if x+12<640 x+=12
// --- end code ---

// ===== EVENT: keyboard A (type=5, subtype=65) =====
// --- code action ---
if x-12>0 x-=12
// --- end code ---

// ===== EVENT: mouse global_left_released (type=6, subtype=56) =====
// --- code action ---
maxreload=0
// --- end code ---

// ===== EVENT: mouse global_left_button (type=6, subtype=50) =====
// --- code action ---
if reload>=1 exit
my_id=instance_create(x+lengthdir_x(48,image_angle),y+lengthdir_y(48,image_angle),bullet)
my_id.image_angle=image_angle
my_id.speed=48
my_id.direction=image_angle
maxreload+=0.25
reload=maxreload
sound_play(sound1)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_xscale=1
image_yscale=1
draw_set_color(color1)
draw_paint_rectangle_c(0,4)
image_xscale=2
image_yscale=0.5
draw_set_color(color2)
image_angle=point_direction(x,y,mouse_x,mouse_y)
draw_paint_rectangle_angle_l(0,image_angle,0,4)
image_xscale=1
image_yscale=1
// --- end code ---
