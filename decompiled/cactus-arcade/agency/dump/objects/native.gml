// object native (index 11)
// sprite: smallcircle
// mask: smallcircle
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
sprite_index=native_appear
image_index=1
image_speed=0.5
direction=point_direction(x,y,player.x,player.y)
z=0
alarm[0]=60
my_dir=random(360)
stepreload=0
energie=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if sprite_index=native_die exit
alarm[0]=90
if round(random(2))=1
{
sprite_index=native_walk
turn_speed=(-1+round(random(1))*2)*4
if speed>0 {speed=0 image_index=0 image_speed=0} else {my_dir=random(360) image_speed=0.2 speed=0.5}
}
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=14) =====
// --- code action ---
if other.z<z+18 and other.z>z
{
if energie>0 energie-=1 else
{
if sprite_index=native_die exit
image_index=0
sprite_index=native_die
image_speed=0.5
sound_play(nativedie)
}
with other
{
sound_play(nativehit)
x=xprevious
y=yprevious
z-=zspeed
my_id=instance_create(x,y,hit)
my_id.z=z
instance_destroy()
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=native_appear
{
image_speed=0
sprite_index=native_walk
}
if sprite_index=native_die instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action (applies to other) ---
with (other) {
if speed>0
{
if !place_meeting(x+lengthdir_x(12,direction),y+lengthdir_y(12,direction),heightchanger) {speed=0.05 my_dir+=turn_speed} else speed=0.5
turn_towards(my_dir,4)
if stepreload>0 stepreload-=speed else {stepreload=5 sound_play(nativestep)}
}
d3d_set_lighting(0)
d3d_set_fog(0,0,0,0)
texture_set_interpolation(0)
d3d_transform_set_identity()
d3d_transform_add_rotation_z(direction)
d3d_transform_add_translation(x,y,z)
draw_set_color(merge_color(c_white,c_red,random(0.4+0.6)))
draw_set_alpha(0.5+random(0.5))
d3d_draw_wall(0,-7,18,0,7,0,sprite_get_texture(sprite_index,image_index),1,1)
d3d_transform_set_identity()
draw_set_alpha(1)
}
// --- end code ---
