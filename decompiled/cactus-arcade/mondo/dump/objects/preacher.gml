// object preacher (index 55)
// sprite: sprite0
// mask: sprite0
// parent: player
// solid=1 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
spr1=preacher1
spr2=preacher2
image_speed=0.25
sprite_index=spr1
reload=0
alarm[0]=100
on=0
dist1=0
d3d_start()
draw_set_color(c_white)
d3d_set_culling(1)
d3d_set_fog(1,c_black,0,0)
d3d_set_perspective(1)
texture_set_interpolation(0)

z=2+random(14)
length=4+random(58)
dir=random(360)

draw_x=-0.0005+random(0.001)
draw_y=-0.0005+random(0.001)
draw_z=-0.0005+random(0.001)
dirspeed=0

get_lines()
text=0
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
sprite_index=spr1
on=2
sound_play(broadend)
sound_stop(speech)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=1
sprite_index=spr2
sound_play(speech)
alarm[1]=(lines+1)*220
treload=220
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on<2 {if dist1<160 dist1+=2} else {if dist1>0 dist1-=1 else room=roomtitle}
if on=1
{
if treload>0 treload-=1 else {treload=219 text+=1}
if reload>0 reload-=1 else
{
reload=30+random(90)
z=2+random(12)
length=4+random(32)
dir=random(360)
dirspeed=-0.2+random(0.4)
lengthspeed=-0.2+random(0.4)
}
dir+=dirspeed
if length+lengthspeed>2 and length+lengthspeed<60 length+=lengthspeed
}
d3d_set_fog(1,c_black,0,dist1*(0.8+random(0.4)))
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_projection(x+draw_x+lengthdir_x(length,dir),y+draw_y+lengthdir_y(length,dir),z+draw_z,x,y,11,0,0,1)
d3d_set_lighting(0)
draw_set_color(c_gray)
d3d_draw_floor(0,room_height,0,room_width,0,0,-1,1,1)
d3d_draw_floor(0,0,16,room_width,room_height,16,-1,1,1)
draw_set_color(c_white)
d3d_set_lighting(1)
d3d_light_define_point(1,x,y,8,8000+random(1000),c_white)
d3d_light_enable(1,1)
draw_x+=-0.005+random(0.01)
draw_y+=-0.005+random(0.01)
draw_z+=-0.005+random(0.01)

if round(random(30))=1 draw_x=0
if round(random(30))=1 draw_y=0
if round(random(30))=1 draw_z=0

draw_sprite_camera2(dir)
// --- end code ---
