// object switch (index 16)
// sprite: smallcircle
// mask: -1
// parent: heightchanger
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
done=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if player.z>z2-2.5 or player.z<z1-10 solid=0 else
{
if !place_meeting(x,y,player) solid=1 else {if player.z<z1 player.zspeed=0 else player.z=z2}
}
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=0) =====
// --- code action ---
if player.z=player.zground and player.zground=z2
{
if z2>z1+2 
{
z2-=0.1
player.z-=0.1
}
else {if done=0 {sound_play(confirmed) execute_string(task)} done=1}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_lighting(1)
d3d_light_define_point(1,x-10,y-10,z2+10,9000000,c_white)
d3d_light_define_point(3,x+10,y-10,z2+10,9000000,c_white)
d3d_light_define_point(2,x+26,y+26,z2+10,9000000,c_white)
d3d_light_enable(1,1)
d3d_light_enable(2,0)
d3d_light_enable(3,1)
draw_set_color(c_ltgray)
d3d_draw_block(x-3.8,y-3.8,z1,x+3.8,y+3.8,z2,-1,1,1)
draw_set_color(c_gray)
d3d_draw_block(x-4,y-4,z1,x+4,y+4,z1+1,-1,1,1)
d3d_set_lighting(0)
d3d_light_enable(1,0)
d3d_light_enable(2,0)
d3d_light_enable(3,0)
// --- end code ---
