// object objEditor (index 0)
// sprite: sprBlock
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.175
on=0
limit=175
sound_play(startsnd)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=0 or on=1 image_yscale=1
if on=2
{
with all {if image_yscale>0 image_yscale-=0.025}
if image_yscale<=0 {global.level+=1 room_goto_next()}
}
if on=3
{
with all {if image_yscale>0 image_yscale-=0.025}
if image_yscale<=0 {sound_play(startsnd) room_restart()}
}
if on=4
{
with all {if object_index=objBlock or object_index=objPickUp or object_index=objGoal nothing=1 else {if image_yscale>0 image_yscale-=0.025}}
if image_yscale<=0 {sound_play(startsnd) with objHazard instance_destroy() with objPickUp {if visible=0 {my_id=instance_create(x,y-9,objPickUp) my_id.dir=dir instance_destroy()}} with objDormantPlayer {visible=1 start=0} on=0}
}
// --- end code ---

// ===== EVENT: mouse global_left_button (type=6, subtype=50) =====
// --- code action ---
if on>1 exit
if on=1 exit
if place_free(floor(mouse_x/16)*16,floor(mouse_y/16)*16) and instance_number(objBlock)<limit
{
instance_create(floor(mouse_x/16)*16,floor(mouse_y/16)*16,objBlock)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if on=0
{
draw_sprite_ext(sprBlock,image_index,floor(mouse_x/16)*16,floor(mouse_y/16)*16,1,1,0,c_gray,image_alpha)
}
draw_sprite_ext(sprCursor,image_index,mouse_x,mouse_y,1,1,0,c_white,image_alpha)
draw_set_color(c_white)
// --- end code ---

// ===== EVENT: keypress R (type=9, subtype=82) =====
// --- code action ---
if on>1 exit
if on=0 
{
on=3
} 
else 
{
on=4
}
with objPlayer
{
dir=0
repeat (8)
{
my_id=instance_create(x,y+8,objParticle)
my_id.direction=dir
my_id.speed=1
dir+=45
}
instance_destroy()
}
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
if on>=1 exit
if instance_number(objBlock)<20 and global.level>0 exit
with objDormantPlayer 
{
if visible=1 
{
sound_play(start2) 
dir=0
repeat (8)
{
my_id=instance_create(x,y+8,objParticle)
my_id.direction=dir
my_id.speed=1
dir+=45
}
instance_create(x,y,objPlayer) 
visible=0
}
}
if global.level>0 create_enemies()
on=1
// --- end code ---
