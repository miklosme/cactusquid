// object pushoververt (index 37)
// sprite: sprite2
// mask: -1
// parent: pvertwall
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
on=1
yangle=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=1
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if on=1
{
if place_meeting(x+4,y,player)
{
sound_play(push2)
on=0
alarm[0]=600
}
if place_meeting(x-4,y,player)
{
sound_play(push2)
on=-1
alarm[0]=600
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if on=1
{
if solid=0
{
if !place_meeting(x,y,player) solid=1
}
if yangle>0 yangle-=1 
if yangle<0 yangle+=1
}
if on=0
{
if yangle<90 yangle+=1 else {solid=0 exit}
}
if on=-1
{
if yangle>-90 yangle-=1 else {solid=0 exit}
}
d3d_transform_set_identity()
d3d_transform_add_rotation_y(yangle)
d3d_transform_add_translation(x,y,-2)
if player.x<x d3d_draw_wall(0,32,0,0,0,18,-1,1,1) else d3d_draw_wall(0,0,0,0,32,18,-1,1,1)
d3d_transform_set_identity()
// --- end code ---
