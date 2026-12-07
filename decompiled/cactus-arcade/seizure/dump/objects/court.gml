// object court (index 7)
// sprite: court_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if !variable_global_exists("scale") global.scale=1
global.home=0
global.speedup=1
global.weak=0
global.explup=0
global.bounce=0
scale=1/global.scale
buffer=surface_create(800*global.scale,600*global.scale)
surface_set_target(buffer)
draw_clear_alpha(c_black,1)
surface_reset_target()
surface=surface_create(800*global.scale,600*global.scale)
surface_set_target(surface)
draw_clear_alpha(c_black,1)
surface_reset_target()
image_xscale=2
image_yscale=2
rate=0.01
x=0
y=0
image_alpha=0.1
level=6
alarm[0]=100
image_speed=1
kills=0
sxms_create("SXMS-3.dll",0)
sxeasy_init(2)
sxfmod_system_createSound("Mother.mp3",0,0,1)
sxeasy_setVolume(1)
sxfmod_sound_setLoopCount(1,10000)
sxfmod_system_playSound(1,0,0)
global.preload=10
combotime=0
combo=0
myscore=0
realscore=0
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
if myscore>global.highscore submit_score()
myscore=0
realscore=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
alarm[0]=90
if !instance_exists(player) exit
if instance_number(enemy)<level+instance_number(chainman)*0.75
{
level+=0.25
my_dir=random(360)
type=floor(random(level/3))
if type>7 type=floor(random(5))
if type=0 instance_create(400+lengthdir_x(700,my_dir),300+lengthdir_y(700,my_dir),sumo)
if type=1 instance_create(400+lengthdir_x(700,my_dir),300+lengthdir_y(700,my_dir),woman)
if type=2 instance_create(400+lengthdir_x(700,my_dir),300+lengthdir_y(700,my_dir),baby)
if type=4 instance_create(400+lengthdir_x(700,my_dir),300+lengthdir_y(700,my_dir),head)
if type=3 create_chainman(400+lengthdir_x(700,my_dir),300+lengthdir_y(700,my_dir))
if type=7 instance_create(400+lengthdir_x(700,my_dir),300+lengthdir_y(700,my_dir),car)
if type=6 instance_create(400+lengthdir_x(700,my_dir),300+lengthdir_y(700,my_dir),tank)
if type=5 instance_create(400+lengthdir_x(700,my_dir),300+lengthdir_y(700,my_dir),sumolarge)
}
else alarm[0]=40
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if combotime>0 combotime-=1 else
{
if combo>2 and instance_exists(player)
{
realscore+=(combo+combo)*100
combo=0
}
}
if myscore<realscore-50 myscore+=50 else myscore=realscore
surface_set_target(surface)
if rate>0.01 rate-=0.0025
draw_surface_ext(buffer,-((800)*((rate*global.scale)/2)),-((800)*((rate*global.scale)/2)),1+(rate),1+(rate),0.1,c_white,1-(3/(level*5)))
/*with bullet draw_my_sprite()
with blood draw_my_sprite()*/
with all {if sprite_index>0 draw_my_sprite()}
with combothing
{
draw_set_font(font3)
/*draw_set_color(c_black)
draw_set_alpha(0.5+image_alpha)
draw_text_transformed(x,y-1,string(number)+"x",scale,scale,angle)
draw_text_transformed(x,y+1,string(number)+"x",scale,scale,angle)
draw_text_transformed(x-1,y,string(number)+"x",scale,scale,angle)
draw_text_transformed(x+1,y,string(number)+"x",scale,scale,angle)*/
draw_set_color(background_color)
draw_set_alpha(1)
draw_text_transformed(x*global.scale,y*global.scale,string(number)+"x",scale*global.scale,scale*global.scale,angle)
}
with kill_count
{
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(c_black)
draw_text_transformed(x*global.scale-1,y*global.scale,"KILL COUNT: "+string(court.kills),2*global.scale,2*global.scale,hspeed*2)
draw_text_transformed(x*global.scale+1,y*global.scale,"KILL COUNT: "+string(court.kills),2*global.scale,2*global.scale,hspeed*2)
draw_text_transformed(x*global.scale,y*global.scale+1,"KILL COUNT: "+string(court.kills),2*global.scale,2*global.scale,hspeed*2)
draw_text_transformed(x*global.scale,y*global.scale-1,"KILL COUNT: "+string(court.kills),2*global.scale,2*global.scale,hspeed*2)
draw_set_font(font2)
draw_text_transformed(x*global.scale-1,(y+32)*global.scale,"COMBO: "+string(court.combo)+" TIME: "+string(ceil(court.combotime*(1/60))),2*global.scale,2*global.scale,hspeed*2)
draw_text_transformed(x*global.scale+1,(y+32)*global.scale,"COMBO: "+string(court.combo)+" TIME: "+string(ceil(court.combotime*(1/60))),2*global.scale,2*global.scale,hspeed*2)
draw_text_transformed(x*global.scale,(y+32)*global.scale+1,"COMBO: "+string(court.combo)+" TIME: "+string(ceil(court.combotime*(1/60))),2*global.scale,2*global.scale,hspeed*2)
draw_text_transformed(x*global.scale,(y+32)*global.scale-1,"COMBO: "+string(court.combo)+" TIME: "+string(ceil(court.combotime*(1/60))),2*global.scale,2*global.scale,hspeed*2)
draw_text_transformed(x*global.scale-1,(y+52)*global.scale,"SCORE: "+string(court.myscore),2*global.scale,2*global.scale,hspeed*2)
draw_text_transformed(x*global.scale+1,(y+52)*global.scale,"SCORE: "+string(court.myscore),2*global.scale,2*global.scale,hspeed*2)
draw_text_transformed(x*global.scale,(y+52)*global.scale+1,"SCORE: "+string(court.myscore),2*global.scale,2*global.scale,hspeed*2)
draw_text_transformed(x*global.scale,(y+52)*global.scale-1,"SCORE: "+string(court.myscore),2*global.scale,2*global.scale,hspeed*2)
draw_set_color(background_color)
draw_set_font(font0)
draw_text_transformed(x*global.scale,y*global.scale,"KILL COUNT: "+string(court.kills),2*global.scale,2*global.scale,hspeed*2)
draw_set_font(font2)
draw_text_transformed(x*global.scale,(y+32)*global.scale,"COMBO: "+string(court.combo)+" TIME: "+string(ceil(court.combotime*(1/60))),2*global.scale,2*global.scale,hspeed*2)
draw_text_transformed(x*global.scale,(y+52)*global.scale,"SCORE: "+string(court.myscore),2*global.scale,2*global.scale,hspeed*2)
if instance_exists(player)
{
draw_set_alpha(0.5)
i=0
x1=x+lengthdir_x(50,180+hspeed*2)
y1=y+69+i*2+lengthdir_y(50,180+hspeed*2)
repeat (4)
{
draw_set_color(make_color_hsv(50*i,random(255),210))
if player.alarm[i]>0 
{
x2=x1+lengthdir_x(player.alarm[i]*(1/12),hspeed*2)
y2=y1+lengthdir_y(player.alarm[i]*(1/12),hspeed*2)
draw_line_width(x1*global.scale,(y1+i*5)*global.scale,x2*global.scale,(y2+i*5)*global.scale,4*global.scale)
}
i+=1
}
draw_set_color(c_gray)
if player.ammo>0
{
x2=x1+lengthdir_x(player.ammo/2,hspeed*2)
y2=y1+lengthdir_y(player.ammo/2,hspeed*2)
draw_line_width(x1*global.scale,(y1+i*5)*global.scale,x2*global.scale,(y2+i*5)*global.scale,4*global.scale)
}
draw_set_alpha(1)
}
}
surface_reset_target()
surface_set_target(buffer)
draw_surface(surface,0,0)
surface_reset_target()
if !instance_exists(player)
{
background_color=make_color_hsv(random(255),random(55),255)
if level<20 level+=1
rate=random(0.1)
if !instance_exists(title_obj)
{
instance_create(-300,-200,title_obj)
instance_create(1500,1300,title_indian)
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_surface_ext(surface,0,0,scale,scale,0,c_white,1)
draw_sprite_ext(court_spr,image_index,0,0,2,2,0,c_white,1)
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
draw_set_alpha(0.01)
v=1
draw_set_color(c_black)
repeat (120)
{
draw_rectangle(0,0,800,600,0)
sxeasy_setVolume(v)
sleep(10)
screen_refresh()
v-=0.01
}
sxfmod_system_release()
sxms_close()
sleep(1000)
game_end()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if instance_exists(player) exit
if myscore>0 exit
sound_play(explode)
rate=0.1
with enemy
{
repeat (10)
{
my_id=instance_create(x-30+random(60),y-30+random(60),blood)
my_id.image_angle=random(360)
my_id.direction=my_id.image_angle
my_id.speed=10+random(8)
}
repeat (10)
{
my_id=instance_create(x-30+random(60),y-30+random(60),blood_drop)
my_id.image_angle=random(360)
my_id.direction=my_id.image_angle
my_id.speed=20+random(10)
}
instance_destroy()
}
with all
{
if object_index=court or object_index=blood_drop or object_index=sxms or object_index=draw_overlay or object_index=blood or object_index=blood_drop or object_index=cursor nothing=1 else instance_destroy()
}
instance_create(400,300,player)
level=3
instance_create(400,-100,kill_count)
kills=0
global.home=0
global.speedup=1
global.weak=0
global.explup=0
global.bounce=0
combo=0
myscore=0
combotime=0
realscore=0
// --- end code ---
