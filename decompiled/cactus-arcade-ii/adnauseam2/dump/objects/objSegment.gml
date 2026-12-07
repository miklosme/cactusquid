// object objSegment (index 0)
// sprite: sprArmSegment
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.15+random(0.05)
image_index=random(6)
on=0
image_xscale=0
image_yscale=0
done=0
yscale=1
energie=1
if x>320 angle_add=random(2) else angle_add=-random(2)
angle_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(h,100,v-4+random(8))
if instance_exists(master)
{
if master.object_index=objSegment {angle_add=master.angle_add image_angle=master.image_angle+my_angle x=master.x+lengthdir_x(56*master.image_xscale,master.image_angle) y=master.y+lengthdir_y(56*master.image_xscale,master.image_angle)} else {image_angle=my_angle+master.image_angle x=master.x y=master.y}
}
else
{
image_angle+=angle_add
gravity=0.15
if speed>6 speed=6
}
if on=1
{
if image_xscale<1 image_xscale+=0.025
image_yscale=image_xscale*yscale
if image_xscale>=0.5 
{
if segments>0 and done=0
{
done=1
segments-=1
my_id=instance_create(x+lengthdir_x(32,image_angle),y+lengthdir_y(32,image_angle),objSegment)
if type=0
{
my_id.image_angle=image_angle
my_id.segments=segments
my_id.on=1
my_id.master=id
my_id.type=type
my_id.my_angle=0
my_id.yscale=yscale*0.9
my_id.h=h
my_id.v=v-5
}
if type=1
{
my_id.image_angle=image_angle
my_id.my_angle=0
my_id.master=id
with my_id {turn_towards(point_direction(x,y,320,480),15)}
my_id.segments=segments
my_id.on=1
my_id.type=type
my_id.yscale=yscale*0.9
my_id.h=h
my_id.v=v-5
}
}
}
}
if type=1 and segments>0 {if round(random(100))=2 angle_speed=(-0.5+random(1))*(1/segments) my_angle+=angle_speed}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if !instance_exists(master)
{
global.my_id=id
with objSegment {if master=global.my_id {speed=master.speed direction=master.direction master=-10010}}
instance_destroy()
}
// --- end code ---
