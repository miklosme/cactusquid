// object move_tazer (index 47)
// sprite: sprite6
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=0 image_blend=global.color
target=instance_create(x,y,move_tazer2)
time=300
// --- end code ---
action_move_contact(90, -1, 0);
action_snap(16, 16);
action_set_hspeed(1, /*relative=*/0);

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
x=target.x
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if time>0 time-=1 else time=300
if time<100 
{
sound_play(elect)
draw_y=y+16
draw_x=x
target_y=target.y-18
if global.colors=1 draw_set_color(c_red) else draw_set_color(global.color)
while draw_y<target_y
{
draw_set_alpha(0.5+random(0.5))
if draw_y-(target.y-16)>-9 ndraw_x=x else ndraw_x=x-10+random(20)
draw_line(draw_x,draw_y,ndraw_x,draw_y+8)
draw_y+=8
draw_x=ndraw_x
}
if collision_line(x,y,target.x,target.y,player,0,1)>0 
{
with player instance_destroy()
}
}
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,0.5+random(0.5))
// --- end code ---
