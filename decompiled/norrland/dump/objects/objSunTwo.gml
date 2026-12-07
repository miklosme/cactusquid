// object objSunTwo (index 54)
// sprite: sprSun
// mask: -1
// parent: -100
// solid=0 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=10
image_yscale=8
/*repeat (10)
{
instance_create(random(room_width),y+random(100),objCloud)
}*/
start=1
image_blend=make_color_hsv(40+random(10),100,200)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---

// --- end code ---

// ===== EVENT: other game_start (type=7, subtype=2) =====
// --- code action ---
global.time=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if start=1 {
if global.time=0 {
background_color=make_color_hsv(180,80,40)
y=256
image_blend=make_color_hsv(30,50,100-random(30))
}
if global.time=1 {
background_color=make_color_hsv(120,80,70)
image_blend=make_color_hsv(50,60,255-random(30))
y=96
}
if global.time=2 or room=rmTitleScreen {
background_color=make_color_hsv(0,80,80)
y=120
image_blend=make_color_hsv(40+random(10),100,200)
}
if global.time=3 {
background_color=make_color_hsv(230,80,40)
image_blend=make_color_hsv(0,100,100-random(30))
y=320
}
start=0
}

x=view_xview[0]+512
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
