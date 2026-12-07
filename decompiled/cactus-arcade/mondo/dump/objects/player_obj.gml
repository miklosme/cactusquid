// object player_obj (index 0)
// sprite: sprite0
// mask: -1
// parent: player
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
z=0
dead=0
my_dir=0
if room=level2 {x=256 y=240 my_dir=0}
if room=level4 my_dir=180
if room=level6 or room=level7 my_dir=-90
d3d_start()
draw_set_color(c_white)
d3d_set_culling(1)
d3d_set_fog(1,c_black,0,0)
d3d_set_perspective(1)
texture_set_interpolation(0)
global.type=1
sound_loop(breath)
stepreload=0
shake=0
draw_x=0
draw_y=0
draw_z=0
dist1=0
dist2=0
hit=0
background_color=c_black
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if stepreload>0 stepreload-=1
if dead=0 {if dist1<300 dist1+=2} else {if z>-6 z-=0.1 if dist1>0 dist1-=2 else {if room=lastroom room=roomtitle else room_restart()}}
d3d_set_fog(1,c_black,0,dist1-shake*240-random(shake*200))
if my_dir<0 my_dir+=360
if my_dir>360 my_dir-=360
// --- end code ---

// ===== EVENT: collision with reset_hit (type=4, subtype=42) =====
// --- code action ---
hit=0
// --- end code ---

// ===== EVENT: collision with mirror_direction (type=4, subtype=41) =====
// --- code action ---
if hit=0
{
hit=1
x=336+(336-x)
y=336+(336-y)
draw_x=draw_x*0.1
draw_y=draw_y*0.1
my_dir+=180
if my_dir>90 and my_dir<270
{
my_dir=90-(my_dir-90)
exit
}
if my_dir<90
{
my_dir=90+(90-my_dir)
exit
}
if my_dir>270
{
my_dir=270-(my_dir-270)
exit
}
}
// --- end code ---

// ===== EVENT: collision with unlock2 (type=4, subtype=23) =====
// --- code action ---
with horwall_dissappear2 locked=0
with vertwall_dissappear2 locked=0
// --- end code ---

// ===== EVENT: collision with unlock1 (type=4, subtype=22) =====
// --- code action ---
with horwall_dissappear1 locked=0
with vertwall_dissappear1 locked=0
// --- end code ---

// ===== EVENT: collision with unlock0 (type=4, subtype=21) =====
// --- code action ---
with horwall_dissappear0 locked=0
with vertwall_dissappear0 locked=0
// --- end code ---

// ===== EVENT: collision with lock0 (type=4, subtype=20) =====
// --- code action ---
with vertwall_dissappear0 locked=1
with horwall_dissappear0 locked=1
// --- end code ---

// ===== EVENT: collision with lock2 (type=4, subtype=19) =====
// --- code action ---
with vertwall_dissappear2 locked=1
with horwall_dissappear2 locked=1
// --- end code ---

// ===== EVENT: collision with lock1 (type=4, subtype=18) =====
// --- code action ---
with vertwall_dissappear1 locked=1
with horwall_dissappear1 locked=1
// --- end code ---

// ===== EVENT: collision with trigger_2type (type=4, subtype=13) =====
// --- code action ---
global.type=2
// --- end code ---

// ===== EVENT: collision with trigger_0type (type=4, subtype=9) =====
// --- code action ---
global.type=0
// --- end code ---

// ===== EVENT: collision with trigger_1type (type=4, subtype=8) =====
// --- code action ---
global.type=1
// --- end code ---

// ===== EVENT: collision with vertwall (type=4, subtype=2) =====
// --- code action ---
if dead=0 sound_play(crush) 
dead=1
// --- end code ---

// ===== EVENT: collision with horwall (type=4, subtype=1) =====
// --- code action ---
if dead=0 sound_play(crush) 
dead=1
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if dead=1 exit
if place_free(x+lengthdir_x(1,my_dir-180),y) x+=lengthdir_x(1,my_dir-180)
if place_free(x,y+lengthdir_y(1,my_dir-180)) y+=lengthdir_y(1,my_dir-180)
if stepreload=0
{
sound_play(step)
stepreload=32
}
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if dead=1 exit
my_dir-=2
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if dead=1 exit
if place_free(x+lengthdir_x(1,my_dir),y) x+=lengthdir_x(1,my_dir)
if place_free(x,y+lengthdir_y(1,my_dir)) y+=lengthdir_y(1,my_dir)
if stepreload=0
{
sound_play(step)
stepreload=25
}
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if dead=1 exit
my_dir+=2
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
sound_stop(breath)
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
dist1=0
dist2=0
if room=level2 {x=256 y=240 my_dir=0}
if room=level4 my_dir=180
if room=level6 or room=level7 my_dir=-90
global.type=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_projection(x+draw_x+random(shake*0.1),y+draw_y+random(shake*0.1),z+8+draw_z+random(shake*0.1),x+lengthdir_x(2,my_dir)+random(shake*0.1),y+random(shake*0.1)+lengthdir_y(2,my_dir),8+random(shake*0.1),0,0,1)
d3d_set_lighting(0)
draw_set_color(c_gray)
d3d_draw_floor(0,room_height,0,room_width,0,0,-1,1,1)
d3d_draw_floor(0,0,16,room_width,room_height,16,-1,1,1)
draw_set_color(c_white)
d3d_set_lighting(1)
d3d_light_define_point(1,x,y,8,10000-random(shake*18000),c_white)
d3d_light_enable(1,1)
if shake>0 shake-=0.1 else shake=0
draw_x+=-0.0005+random(0.001)
draw_y+=-0.0005+random(0.001)
draw_z+=-0.0005+random(0.001)

if round(random(30))=1 draw_x=0
if round(random(30))=1 draw_y=0
if round(random(30))=1 draw_z=0
// --- end code ---
