// object box (index 2)
// sprite: sprite1
// mask: -1
// parent: heightchanger
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
z1=1
on=1
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if zmax=240 {with door on=1 sound_play(confirmed)}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=0 {if z2>1 z2-=2 else instance_destroy() exit}
if player.z>z2-2.5 or player.z<z1-10 solid=0 else
{
if !place_meeting(x,y,player) solid=1 else {if player.z<z1 player.zspeed=0 else player.z=z2}
}
if !place_meeting(x,y,player) or player.z>z2
{
if z2<zmax-0.5 z2+=0.5
}
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=0) =====
// --- code action ---
if player.z>player.zground exit
if zmax<240
{
other.zground=z2
if other.z=z2
{
global.number=number
if z2>2 
{
z2-=0.1
other.z-=0.1
other.zground=z2
}
}
}
else
{
if other.z=z2
{
if z2>3 
{
z2-=2
other.z=z2
other.zground=z2
}
else {z2=1 player.z=1 with box {if zmax<240 {if z2>3 z2-=2 else z2=1}}}
global.check=0
with box {if z2=1 global.check+=1}
if global.check=instance_number(box) {with box instance_destroy()}
if instance_number(box)=1 instance_destroy()
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if number=global.number+1 {image_blend=make_color_hsv(0,0,255-random(35)) image_alpha=0.9+random(0.1) } else {image_alpha=0.5-random(0.1) image_blend=c_gray}
if z2>1
{
d3d_set_lighting(1)
d3d_light_define_point(1,x-10,y-10,z2+10,9000000,c_white)
d3d_light_define_point(3,x+10,y-10,z2+10,9000000,c_white)
d3d_light_define_point(2,x+26,y+26,z2+10,9000000,c_white)
d3d_light_enable(1,1)
d3d_light_enable(2,1)
d3d_light_enable(3,1)
draw_set_color(image_blend)
draw_set_alpha(image_alpha)
d3d_set_depth(point_distance(x,y,player.x,player.y)*0.1)
d3d_draw_block(x+2,y+2,z1,x+14,y+14,z2,-1,1,1)
draw_set_alpha(1)
d3d_set_lighting(0)
d3d_light_enable(1,0)
d3d_light_enable(2,0)
d3d_light_enable(3,0)
}
// --- end code ---
