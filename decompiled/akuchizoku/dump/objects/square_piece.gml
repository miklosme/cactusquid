// object square_piece (index 81)
// sprite: sprite112
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0
energie=60
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<=0 
{
instance_destroy()
dir=0
sound_play(weirdsplode)
player_create.shake=16
repeat (12)
{
my_id=instance_create(x,y,crazysmoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
start_dir=round(master.dir/22.5)
repeat (4)
{
my_id=instance_create(x,y,debris)
my_id.sprite_index=squareside
my_id.direction=start_dir*22.5
my_id.speed=2+random(4)
my_id.gravity_direction=210
my_id.gravity=0.12
my_id.image_blend=image_blend
my_id.color=c_white
my_id.onsmoke=0
my_id.image_index=start_dir
my_id.image_speed=0.1+random(0.1)
start_dir+=4
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_blend=merge_color(c_white,background_color,0.2)
draw_sprite_snap()
//draw_dot_line(x,y,master.x,master.y,c_lime,0.35)
draw_sprite_ext(dot2,image_index,round(x/4)*4,round(y/4)*4,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
