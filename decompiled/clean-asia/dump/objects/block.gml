// object block (index 3)
// sprite: sprite7
// mask: sprite8
// parent: piece
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=2
visible=0
image_speed=0
start_x=x
start_y=y
energie=16
start=0
flash=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
global.game_score+=500
sound_play(block_go)
instance_create(x,y,smaller_explosion)
with target alarm[2]=2
dest_x=x-24
dest_y=y-24
i=0
repeat (36)
{
my_id[i]=instance_create(dest_x,dest_y,shot)
my_id[i].dir=point_direction(x,y,my_id[i].x,my_id[i].y)
i+=1
if i=6 or i=12 or i=18 or i=24 or i=30 or i=36 {dest_x=x-24 dest_y+=8} else dest_x+=8
}
i=0
repeat (36)
{
dist=point_distance(my_id[i].x,my_id[i].y,x,y)
my_id[i].x=x+lengthdir_x(dist,image_angle+my_id[i].dir) 
my_id[i].y=y+lengthdir_y(dist,image_angle+my_id[i].dir) 
my_id[i].image_angle=image_angle
my_id[i].direction=point_direction(x,y,my_id[i].x,my_id[i].y)
my_id[i].speed=point_distance(x,y,my_id[i].x,my_id[i].y)*0.1
my_id[i].my_color1=image_blend
my_id[i].image_blend=image_blend
i+=1
}
sound_player.combo_time=120
sound_player.combo+=4
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if start=0
{
target.start=1
start=1
dir=point_direction(target.x,target.y,x,y)
dist=point_distance(x,y,target.x,target.y)
}
with target check=1
// --- end code ---

// ===== EVENT: collision with shot (type=4, subtype=8) =====
// --- code action ---
if other.dangerous=0 exit
if energie>0 energie-=1 else instance_destroy()
with other 
{
repeat (3)
{
my_id=instance_create(x,y,spark)
my_id.h=color_get_hue(image_blend)
}
instance_destroy()
}
flash=1
// --- end code ---
