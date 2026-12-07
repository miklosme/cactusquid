// object launchball (index 22)
// sprite: smallcircle
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
scale=0
friction=0.02
z=9
on=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if scale<1 {scale+=0.05 exit} 
else 
{
if on=0
{
if infected.shots=0
{
infected.alarm[3]=10
}
zspeed=3+random(5)
direction=random(360)
speed=0.5+random(1.8)
sound_play(launch)
on=1
}
}
if z+zspeed>0 zspeed-=0.1 else {instance_destroy() instance_create(x,y,legball)}
z+=zspeed
// --- end code ---

// ===== EVENT: collision with wall_rot2 (type=4, subtype=26) =====
// --- code action ---
move_bounce_solid(0)
// --- end code ---

// ===== EVENT: collision with wall_rot (type=4, subtype=25) =====
// --- code action ---
move_bounce_solid(0)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if on=0 z=13.5+infected.scale-2.2
d3d_set_fog(0,0,0,0)
draw_set_color(merge_color(c_black,c_red,scale))
d3d_draw_ellipsoid(x-2.05*scale,y-2.05*scale,z,x+2.05*scale,y+2.05*scale,z+4.1*scale,-1,1,1,12)
d3d_set_fog(1,background_color,0,player.dist)
// --- end code ---
