// object bullet (index 14)
// sprite: smallcircle
// mask: smallcircle
// parent: -100
// solid=0 visible=1 depth=-4 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
life=100
// --- end code ---

// ===== EVENT: collision with heightchanger (type=4, subtype=3) =====
// --- code action ---
done=0
if z<other.z2 and z-zspeed>other.z2
{
done=1
xspeed=lengthdir_x(speed,direction)
yspeed=lengthdir_y(speed,direction)
while z<other.z2
{
z-=zspeed*0.2
y-=yspeed*0.5
x-=xspeed*0.5
}
my_id=instance_create(x,y,hit)
my_id.z=z
instance_destroy()
}

if z<other.z1 and z-zspeed>other.z1
{
done=1
xspeed=lengthdir_x(speed,direction)
yspeed=lengthdir_y(speed,direction)
while z>other.z1
{
z-=zspeed*0.2
y-=yspeed*0.5
x-=xspeed*0.5
}
my_id=instance_create(x,y,hit)
my_id.z=z
instance_destroy()
}

if done=0 and z>other.z1 and z<other.z2
{
move_contact_solid(speed,direction)
my_id=instance_create(x,y,hit)
my_id.z=z
instance_destroy()
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=bullhit
{
instance_destroy()
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
z+=zspeed
if life>0 life-=1 else instance_destroy()
d3d_set_fog(0,0,0,0)
draw_set_color(merge_color(c_white,c_yellow,random(1)))
d3d_transform_set_identity()
d3d_transform_add_rotation_y(-zdir)
d3d_transform_add_rotation_z(direction)
d3d_transform_add_translation(x,y,z)
d3d_draw_block(0,-0.075,-0.075,1,0.075,0.075,-1,1,1)
d3d_transform_set_identity()
// --- end code ---
