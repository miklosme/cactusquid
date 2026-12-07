// object objGameplay (index 10)
// sprite: sprite8
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
level=0
y=-240
units=0
destroyed=0
my_score=0
highscore=global.highscore
my_x=800
init_map()
alpha=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if (round(random(10000-level))=2 or instance_number(objEnemy)<(5+level)) and instance_exists(objPlayer)
{
type=floor(random(round(random(4))))
level+=0.1
if type=3 instance_create(random(room_width),random(room_height),objPowerPlant)
if type=1 instance_create(random(room_width),random(room_height),objStar)
if type=0 {dir=random(360) instance_create(400+lengthdir_x(640,dir),240+lengthdir_y(640,dir),objTank)}
if type=2 {dir=random(360) instance_create(400+lengthdir_x(640,dir),240+lengthdir_y(640,dir),objWanderer)}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(merge_color(c_red,c_white,0.9+random(0.1)))
draw_set_alpha((0.3+random(0.2))*alpha)
i=0
repeat (198)
{
draw_line(map_x[i],map_y[i],map_x[i+1],map_y[i+1])
map_x[i]+=-1+random(2)
map_y[i]+=-1+random(2)
i+=1
}
if alpha>0 alpha-=0.02 else init_map()
draw_set_alpha(0.5+random(0.2))

draw_rectangle(0,0,room_width-1,room_height-1,1)
draw_line(0,20,room_width,20)
draw_set_font(font0)

if instance_exists(objPlayer)
{
getx=objPlayer.x
gety=objPlayer.y
geten=objPlayer.energie*25
}
else
{
geten=0
getx=400
gety=240
}
units=instance_number(objEnemy)
draw_text(my_x,4,"CURRENT UNITS GATHERED: "+string(my_score)+" CURRENT RECORD: "+string(highscore)+" CURRENT POSITION: "+string(getx)+", "+string(gety)+" CURRENT ENERGY: "+string(geten)+" CURRENT UNITS: "+string(units)+" UNITS DESTROYED: "+string(destroyed))
if my_x>-1000 my_x-=1 else my_x=800  
if instance_exists(objPlayer) {if y>-300 y-=10} else {if y<240 y+=10}
draw_sprite_ext(sprite_index,image_index,400,y,image_xscale,image_yscale,image_angle,draw_get_color(),draw_get_alpha())
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
alpha=0.0025
bgm_FadeVol(global.song,0,1000)
repeat (300)
{
draw_set_color(c_black)
draw_set_alpha(alpha)
draw_rectangle(0,0,800,480,0)
draw_set_alpha(1)
screen_refresh()
sleep(3)
}
bgm_stop()
bgm_Unload()
sleep(300)
game_end()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if !instance_exists(objPlayer)
{
instance_create(400,240,objPlayer)
}
// --- end code ---
