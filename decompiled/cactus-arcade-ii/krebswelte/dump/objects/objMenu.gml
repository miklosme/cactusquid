// object objMenu (index 29)
// sprite: sprite15
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
room_set_persistent(GamePlay,0)
h=random(255)
s=random(100)
v=70+random(70)
global.color=make_color_hsv(h,s,v)
background_color=make_color_hsv(h,s,v/4)
h+=125
if h>255 h-=255
global.color2=make_color_hsv(h,s,v)
global.color3=make_color_hsv(h,s,200)
with objWall {if frac(x*(1/16))>0 {solid=0 image_blend=global.color3}}
with objWall {wall_check() if solid=1 image_blend=global.color}
start_x=floor(random(640/16))
start_y=floor(random(480/16))
repeat (10+random(50))
{
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1)
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
my_id=instance_create(start_x*16,start_y*16,objDetail)
if instance_exists(my_id)
{
my_id.image_blend=global.color
if round(random(3))>0 my_id.image_index+=16
}
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}

repeat (5+random(10))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1)
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
my_id=instance_create(start_x*16+8,start_y*16,objNpc)
my_id.image_blend=global.color2
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
with objWall {solid=1}
with objWall {wall_check()}
alpha=0
//file_delete("gamedata")
room_set_persistent(GamePlay,1)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if alpha>0
{
alpha+=0.01
draw_set_alpha(alpha)
draw_set_color(c_black)
draw_rectangle(-1,-1,641,481,0)
draw_set_alpha(1)
}
if alpha>1
{
if file_exists("gamedata") load_game() else {init_players() set_weapons()}
room=GamePlay
}
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if alpha=0 alpha=0.01
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if alpha=0 alpha=0.01
// --- end code ---
