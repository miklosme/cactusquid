// object player (index 14)
// sprite: sprite0
// mask: sprite3
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
leg1=instance_create(x,y,lrpiece)
leg1.image_xscale=0.5
leg1.image_yscale=0.2
leg2=instance_create(x,y,lrpiece)
leg2.image_xscale=0.5
leg2.image_yscale=0.2
my_dir=-80
height=16
mode=1
logo=1
sound_loop(rainsnd)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_free(x,y+1)
{
gravity=1
gravity_direction=270
my_dir=180
}
else
{
gravity=0
}
instance_create(random(640),-60,rain)
if my_dir>360 my_dir-=360
// --- end code ---

// ===== EVENT: collision with block32 (type=4, subtype=16) =====
// --- code action ---
move_contact_solid(direction,speed)
vspeed=0
my_dir=-80
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if height>0 exit
if place_free(x+8,y) x+=8 else move_contact_solid(0,8)
if !place_free(x,y+2) my_dir-=30
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if height>0 exit
if place_free(x-8,y) x-=8 else move_contact_solid(180,8)
if !place_free(x,y+2) my_dir+=30
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if mode=0 {if height>0 height-=2 else height=0 if logo>0 logo-=0.1}
if mode=1 {if height<16 height+=2 else {height=16 my_dir=90}}
leg1.x=x-8
leg1.y=y+12
leg1.image_angle=260+lengthdir_x(40*(1-(height*(1/16))),my_dir)
leg2.x=x+8
leg2.y=y+12
leg2.image_angle=280-lengthdir_x(40*(1-(height*(1/16))),my_dir)
draw_set_color(c_black)
draw_paint_rectangle_c_ext(0,1,height)
if logo>0
{
draw_set_color(c_white)
draw_text_paint_size(320-(string_length("MALICIOUS AI")*12)*logo,120,"MALICIOUS AI",3,0.75*logo)
}
draw_set_color(c_black)
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
if mode=0 mode=1 else mode=0
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if height>0 exit
if !place_free(x,y+2) vspeed=-12
// --- end code ---
