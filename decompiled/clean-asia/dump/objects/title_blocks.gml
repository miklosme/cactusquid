// object title_blocks (index 21)
// sprite: sprite16
// mask: sprite17
// parent: piece
// solid=0 visible=0 depth=-3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=2
visible=0
image_speed=0
start_x=x
start_y=y
energie=8
start=0
global.start=0
image_blend=c_lime
image_alpha=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
with piece alarm[0]=2
dest_x=x-12
dest_y=y-12
i=0
repeat (9)
{
my_id[i]=instance_create(dest_x,dest_y,shot)
my_id[i].dir=point_direction(x,y,my_id[i].x,my_id[i].y)
my_id[i].image_blend=image_blend
i+=1
if i=3 or i=6 {dest_x=x-12 dest_y+=8} else dest_x+=8
}
i=0
repeat (9)
{
dist=point_distance(my_id[i].x,my_id[i].y,x,y)
my_id[i].x=x+lengthdir_x(dist,image_angle+my_id[i].dir) 
my_id[i].y=y+lengthdir_y(dist,image_angle+my_id[i].dir) 
my_id[i].image_angle=image_angle
my_id[i].direction=point_direction(x,y,my_id[i].x,my_id[i].y)
my_id[i].speed=point_distance(x,y,my_id[i].x,my_id[i].y)*0.1
i+=1
}
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
with piece {my_angle=image_angle image_angle=0 my_x=x my_y=y x=start_x y=start_y}
image_index=0
if place_meeting(x+1,y,piece) image_index=1
if place_meeting(x,y-1,piece) image_index=2
if place_meeting(x-1,y,piece) image_index=3
if place_meeting(x,y+1,piece) image_index=4
if place_meeting(x+1,y,piece) and place_meeting(x,y-1,piece) image_index=5
if place_meeting(x,y-1,piece) and place_meeting(x-1,y,piece) image_index=6
if place_meeting(x-1,y,piece) and place_meeting(x,y+1,piece) image_index=7
if place_meeting(x,y+1,piece) and place_meeting(x+1,y,piece) image_index=8
if place_meeting(x+1,y,piece) and place_meeting(x-1,y,piece) image_index=9
if place_meeting(x,y+1,piece) and place_meeting(x,y-1,piece) image_index=10
if place_meeting(x,y+1,piece) and place_meeting(x,y-1,piece) and place_meeting(x-1,y,piece) image_index=11
if place_meeting(x-1,y,piece) and place_meeting(x,y+1,piece) and place_meeting(x+1,y,piece) image_index=12
if place_meeting(x+1,y,piece) and place_meeting(x,y-1,piece) and place_meeting(x,y+1,piece) image_index=13
if place_meeting(x+1,y,piece) and place_meeting(x,y-1,piece) and place_meeting(x-1,y,piece) image_index=14
if place_meeting(x,y+1,piece) and place_meeting(x,y-1,piece) and place_meeting(x-1,y,piece) and place_meeting(x+1,y,piece) image_index=15

if start=1
{
dir=point_direction(target.x,target.y,x,y)
dist=point_distance(x,y,target.x,target.y)
target.start=1
start=1
}

x=my_x
y=my_y
image_angle=my_angle
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if visible=0 exit
if image_alpha<1 image_alpha+=0.01
// --- end code ---

// ===== EVENT: collision with shot (type=4, subtype=8) =====
// --- code action ---
if other.dangerous=0 exit
if energie>0 energie-=1 else instance_destroy()
with other instance_destroy()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if visible=0 exit
if global.start=0 
{
sound_play(sblock_go)
global.start=1
}
instance_destroy()
// --- end code ---
