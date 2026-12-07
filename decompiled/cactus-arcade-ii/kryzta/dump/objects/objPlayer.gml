// object objPlayer (index 1)
// sprite: sprBullet
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
energie=1
reload=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
alpha=0.0025
repeat (300)
{
draw_set_color(background_color)
draw_set_alpha(alpha)
draw_rectangle(0,0,800,480,0)
draw_set_alpha(1)
draw_rectangle(0,0,room_width-1,room_height-1,1)
draw_set_alpha(0.5+random(0.2))
draw_set_color(merge_color(c_red,c_white,0.9+random(0.1)))
draw_rectangle(0,0,room_width-1,room_height-1,1)
draw_set_alpha(1)
screen_refresh()
sleep(3)
}
with objGameplay
{
if my_score>global.highscore
{
url="http://h1.ripway.com/cactussoft/kryzta/highscore.php"+"?action=set&&name="+global.name+"&&score="+string(round(my_score))
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
global.highscore=my_score
my_file=file_text_open_write("kryzta.score")
file_text_write_string(my_file,string(global.highscore))
file_text_close(my_file)
}
}
room_restart()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !keyboard_check(vk_left) and !keyboard_check(vk_right) 
{
if hspeed>0 hspeed-=0.25 else {if hspeed<-0.25 hspeed+=0.25 else hspeed=0}
}

if !keyboard_check(vk_up) and !keyboard_check(vk_down) 
{
if vspeed>0 vspeed-=0.25 else {if vspeed<-0.25 vspeed+=0.25 else vspeed=0}
}
image_xscale=energie
image_yscale=energie
if reload>0 reload-=1
if speed>1 image_angle=direction

/*
if shake>0 shake-=0.25
dir=point_direction(view_x+400,view_y+240,x,y)
dist=point_distance(view_x+400,view_y+240,x,y)
if dist>6
{
if view_speed<dist*0.125 view_speed+=0.125 else {view_speed=dist*0.125}
view_x+=lengthdir_x(view_speed,dir)
view_y+=lengthdir_y(view_speed,dir)
}
else {if view_speed>0 view_speed-=0.125 else view_speed=0}
if view_add<view_speed view_add=view_speed else {if view_add>0.25 view_add-=0.25 else view_add=0}
view_wview[0]=700+(view_add-1)*16+shake
view_hview[0]=(view_wview[0]/4)*3+(shake*0.5)
view_xview[0]=view_x+350-view_wview[0]/2-shake+random(shake*2)
view_yview[0]=view_y+240-view_hview[0]/2-shake+random(shake*2)
global.scale=view_wview[0]/700
// --- end code ---

// ===== EVENT: collision with objWanderer (type=4, subtype=14) =====
// --- code action ---
instance_create(other.x,other.y,objHit)
with other {
dir=image_angle
repeat (8)
{
my_id=instance_create(x,y,objExplode)
my_id.direction=dir
my_id.speed=4
dir+=45
}
instance_destroy()
}
sound_play(hit)
if energie>1 energie=1 else instance_destroy()
// --- end code ---

// ===== EVENT: collision with objMissile (type=4, subtype=9) =====
// --- code action ---

with other 
{
dir=image_angle
repeat (8)
{
my_id=instance_create(x,y,objHit)
my_id.direction=dir
my_id.speed=4
dir+=45
}
instance_destroy()
}
sound_play(hit)
if energie>1 energie=1 else instance_destroy()
// --- end code ---

// ===== EVENT: collision with objMine (type=4, subtype=6) =====
// --- code action ---
if energie<4 energie+=1 else objGameplay.my_score+=1
with other instance_destroy()
// --- end code ---

// ===== EVENT: collision with objBullet (type=4, subtype=2) =====
// --- code action ---
if other.parent=id exit
instance_create(other.x,other.y,objHit)
with other instance_destroy()
sound_play(hit)
if energie>1 energie=1 else instance_destroy()
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if energie<=1 exit
dir=0
repeat (16*energie)
{
my_id=instance_create(x,y,objBullet)
my_id.direction=dir
my_id.speed=5
my_id.parent=id
dir+=360/(16*energie)
}
energie=1
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
motion_add(270,0.25)
if speed>4 speed=4
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
motion_add(0,0.25)
if speed>4 speed=4
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
motion_add(90,0.25)
if speed>4 speed=4
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
motion_add(180,0.25)
if speed>4 speed=4
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x<0 x=0
if x>800 x=800
if y>480 y=480
if y<0 y=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_alpha(0.5+random(0.2))
draw_set_color(merge_color(c_red,c_white,0.9+random(0.1)))
i=1
repeat energie
{
draw_circle(x,y,2*i,1)
i+=1
}
// --- end code ---
