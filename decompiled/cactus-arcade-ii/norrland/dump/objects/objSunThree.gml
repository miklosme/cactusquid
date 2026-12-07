// object objSunThree (index 82)
// sprite: sprSun
// mask: -1
// parent: -100
// solid=0 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=5
image_yscale=3
repeat (10)
{
my_id=instance_create(random(1024),y-50+random(72),objNewCloud)
my_id.image_blend=c_dkgray
my_id.depth=99
}
image_blend=make_color_hsv(40+random(10),100,200)
my_y=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(3))=2 image_blend=make_color_hsv(40-my_y*0.2+random(10),100,200)

if my_y<200 my_y+=0.1 else {
global.subtext="FISHING IS FUN!"
global.text="DE ÄR KUL#Å FISKA!"
global.my_room=rmRowBoat
room_goto(rmMessage)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
x=view_xview[0]+512
y=round((96+my_y*0.5)*0.2)*5
draw_set_color(merge_color(make_color_hsv(120+random(40),90+random(20),90),make_color_hsv(0+random(10),160,100),my_y*(1/200)))
draw_rectangle(0,0,room_width,264,0)
draw_set_color(make_color_hsv(random(30),90+random(20),90))
draw_rectangle(0,264,400,room_height,0)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
