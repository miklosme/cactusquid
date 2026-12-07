// object targetmark (index 25)
// sprite: sprite17
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1000 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.5
shot=0
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(master) 
{
if master.object_index=segment
{
if master.split=1
{
x=master.x+lengthdir_x(master.sprite_width*0.5,master.image_angle) 
y=master.y+lengthdir_y(master.sprite_width*0.5,master.image_angle)
}
else
{
x=master.x+lengthdir_x(master.sprite_width*0.25,master.image_angle) 
y=master.y+lengthdir_y(master.sprite_width*0.25,master.image_angle)
}
}
else
{
x=master.x+lengthdir_x(master.sprite_width*0.25,master.image_angle) 
y=master.y+lengthdir_y(master.sprite_width*0.25,master.image_angle)
}
}
if instance_exists(player)
{
if player.x>x-2 and player.x<x+2 {if reload=0 and shot=0 sound_play(targetsnd) reload=20}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite(sprite_index,image_index,x,y)
if instance_exists(player) 
{
if reload>0 draw_sprite(target2,image_index,x,y) 
draw_sprite(target2,image_index,player.x,y)
draw_sprite(sprite_index,image_index,x,player.y) 
}
if reload>0 reload-=1
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
if reload=0 exit
if shot=1 exit
shot=1
with player {dir=180 repeat (6) {my_id=instance_create(x,y,homingshot) my_id.direction=dir my_id.speed=3 my_id.my_x=targetmark.x my_id.my_y=targetmark.y dir+=180/5}}
// --- end code ---
