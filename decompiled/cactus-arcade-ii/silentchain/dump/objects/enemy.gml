// object enemy (index 1)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
size=0.5+random(1)
spike=instance_create(x,y,enemy_spike)
spike.image_xscale=size
spike.image_yscale=size
spike.size=size
spike.target=id
vspeed=3-(size*2)
energie=1
color2=merge_color(global.the_pcol2,global.the_ecol2,energie)
color1=merge_color(global.the_pcol1,global.the_ecol1,energie)
// --- end code ---

// ===== EVENT: collision with shot (type=4, subtype=7) =====
// --- code action ---
if energie-0.1>0 energie-=0.1 else 
{
spike.speed=size*3 spike.anglespeed=0 spike.direction=spike.image_angle
gameplay.kills+=1+instance_number(player_piece)
start_size=size
while size>0
{
my_size=random(start_size)
my_id=instance_create(x-random(size/2)+random(size),y-random(size/2)+random(size),splat)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.color1=color1
my_id.color2=color2
my_id.speed=random(3)
my_id.size=my_size
size-=my_size*0.2
}
sound_play(sound1)
gameplay.level+=0.02
instance_destroy() 
}
color2=merge_color(global.the_pcol2,global.the_ecol2,energie)
color1=merge_color(global.the_pcol1,global.the_ecol1,energie)
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=6) =====
// --- code action ---
if energie>0 energie-=0.05 else 
{
with player
{
dead=1
start_size=size
my_id=instance_create(x,y,player_piece) 
my_id.size=size my_id.target=other.id
while size>0
{
my_size=random(start_size*0.5)
my_id=instance_create(x-random(size/2)+random(size),y-random(size/2)+random(size),splat)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(3)
my_id.size=my_size
my_id.color2=global.the_pcol2
my_id.color1=global.the_pcol1
size-=my_size*0.2
}
sound_play(sound1)
instance_destroy()
}
gameplay.kills+=1+instance_number(player_piece) 
instance_destroy() 
my_id=instance_create(x,y,player_piece) 
my_id.size=size my_id.target=other.id spike.speed=size*3 
spike.anglespeed=0 spike.direction=spike.image_angle 
gameplay.level+=0.02 exit
}
color2=merge_color(global.the_pcol2,global.the_ecol2,energie)
color1=merge_color(global.the_pcol1,global.the_ecol1,energie)
// --- end code ---

// ===== EVENT: collision with player_piece (type=4, subtype=0) =====
// --- code action ---
if energie>0.025 energie-=0.025 else {gameplay.kills+=1+instance_number(player_piece) instance_destroy() my_id=instance_create(x,y,player_piece) my_id.size=size my_id.target=other.id spike.speed=size*3 spike.anglespeed=0 spike.direction=spike.image_angle gameplay.level+=0.02 exit}
color2=merge_color(global.the_pcol2,global.the_ecol2,energie)
color1=merge_color(global.the_pcol1,global.the_ecol1,energie)
if other.size<2 other.size+=0.015
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y>560 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if energie=1
{
color2=merge_color(global.the_pcol2,global.the_ecol2,energie)
color1=merge_color(global.the_pcol1,global.the_ecol1,energie)
}
image_xscale=size
image_yscale=size
draw_set_color(image_blend)
draw_circle_color(x,y,size*32,color1,color2,0)
// --- end code ---
