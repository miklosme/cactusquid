// object player2 (index 65)
// sprite: sprite51
// mask: sprite19
// parent: player
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if !instance_exists(sound_player) {nospawn=1 instance_destroy() exit}
reload=0
my_id=instance_create(x,y,pripple)
my_id.my_color=c_white
elec=global.elec
start=100
image_speed=0
charge=0
bomb_reload=0
my_dir=0
shield_load=0
nospawn=0
points=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if nospawn=1 exit
global.elec=round(elec*0.7)
if global.elec<200 global.elec=200
instance_create(x,y,pripple)
instance_create(x,y,pblow)
my_id=instance_create(x,y,screen_shake)
my_id.shake_minus=0.2
if sound_player.tries=0 sound_player.alarm[0]=480 else sound_player.alarm[0]=320
sound_player.alarm[1]=60
sound_player.dead_show=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
my_dir+=1
if bomb_reload>0 bomb_reload-=1
if reload>0 reload-=1
if shield_load>0 shield_load-=1
if keyboard_check(ord('X')) 
{
if shield_load=0 {if elec>0 elec-=1 shield_load=5} 
if image_index<9 image_index+=1
}
else
{
if image_index>0 image_index-=1
}

if image_index>0 or elec=999 exit
with shot {motion_add(point_direction(x,y,player2.x,player2.y),0.35) if speed>4 speed=4}
// --- end code ---

// ===== EVENT: collision with enemy_projectile (type=4, subtype=34) =====
// --- code action ---
if start>0 exit 
if image_index=9 {if other.bounce=0 {repeat (4) instance_create(x,y,spark) other.bounce=1 other.direction=point_direction(x,y,other.xprevious,other.yprevious) other.image_angle=other.direction other.x+=lengthdir_x(8,other.direction) other.y+=lengthdir_y(8,other.direction)}} else instance_destroy()
// --- end code ---

// ===== EVENT: collision with shot (type=4, subtype=8) =====
// --- code action ---
if elec=999 exit
elec+=1
if elec>999 elec=999
with other instance_destroy()
// --- end code ---

// ===== EVENT: collision with piece (type=4, subtype=5) =====
// --- code action ---
if start>0 or image_index=9 exit 
instance_destroy()
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if keyboard_check(ord('C')) exit
if reload>0 exit
if keyboard_check(ord('X')) exit
sound_play(shoot_snd)
if elec<100
{
my_id=instance_create(x,y,p2_bullet)
my_id.vspeed=-8
my_id.energie=0.25
reload=5
}
if elec>99 and elec<200
{
my_id=instance_create(x,y,p2_bullet)
my_id.vspeed=-10
my_id.image_index=1
my_id.energie=0.5
reload=7
}
if elec>199 and elec<300
{
my_id=instance_create(x,y,p2_bullet)
my_id.vspeed=-10
my_id.image_index=1
my_id.energie=0.5
reload=10
my_id=instance_create(x,y,p2_bullet)
my_id.speed=8
my_id.direction=90-lengthdir_x(10,my_dir)
my_id.energie=0.25
my_id=instance_create(x,y,p2_bullet)
my_id.speed=8
my_id.direction=90+lengthdir_x(10,my_dir)
my_id.energie=0.25
}
if elec>299 and elec<400
{
my_id=instance_create(x,y,p2_bullet)
my_id.vspeed=-10
my_id.image_index=2
my_id.energie=1
my_id=instance_create(x,y,p2_bullet)
my_id.speed=8
my_id.direction=90+lengthdir_x(10,my_dir)
my_id.image_index=1
my_id.energie=0.5
my_id=instance_create(x,y,p2_bullet)
my_id.speed=8
my_id.direction=90-lengthdir_x(10,my_dir)
my_id.image_index=1
my_id.energie=0.5
reload=12
}
if elec>399 and elec<600
{
my_id=instance_create(x,y,p2_bullet)
my_id.vspeed=-10
my_id.image_index=3
my_id.energie=1
my_id=instance_create(x,y,p2_bullet)
my_id.speed=8
my_id.direction=90-lengthdir_y(8,my_dir)
my_id.image_index=1
my_id.energie=0.5
my_id=instance_create(x,y,p2_bullet)
my_id.speed=8
my_id.direction=90+lengthdir_y(8,my_dir)
my_id.image_index=1
my_id.energie=0.5
my_id=instance_create(x,y,p2_bullet)
my_id.speed=7
my_id.direction=90+lengthdir_x(15,my_dir)
my_id.energie=0.25
my_id=instance_create(x,y,p2_bullet)
my_id.speed=7
my_id.direction=90-lengthdir_x(15,my_dir)
my_id.energie=0.25
reload=15
}
if elec>499 and elec<800
{
my_id=instance_create(x,y,p2_bullet)
my_id.vspeed=-10
my_id.image_index=3
my_id.energie=2
my_id=instance_create(x,y,p2_bullet)
my_id.speed=7
my_id.direction=90+lengthdir_x(20,my_dir)
my_id.image_angle=my_id.direction-90
my_id.image_index=2
my_id.energie=1
my_id=instance_create(x,y,p2_bullet)
my_id.speed=7
my_id.direction=90-lengthdir_x(20,my_dir)
my_id.image_index=2
my_id.image_angle=my_id.direction-90
my_id.energie=1
my_id=instance_create(x,y,p2_bullet)
my_id.image_index=1
my_id.speed=8
my_id.direction=90+lengthdir_y(90,my_dir)
my_id.energie=0.5
my_id=instance_create(x,y,p2_bullet)
my_id.image_index=1
my_id.speed=8
my_id.direction=90-lengthdir_y(90,my_dir)
my_id.energie=0.5
reload=12
}
if elec>799
{
my_id=instance_create(x,y,p2_bullet)
my_id.vspeed=-10
my_id.image_index=4
my_id.energie=2.5
my_id=instance_create(x,y,p2_bullet)
my_id.speed=8
my_id.direction=95
my_id.image_angle=5
my_id.image_index=3
my_id.energie=2
my_id=instance_create(x,y,p2_bullet)
my_id.speed=8
my_id.direction=85
my_id.image_index=3
my_id.image_angle=-5
my_id.energie=2
my_id=instance_create(x,y,p2_bullet)
my_id.image_index=2
my_id.speed=7
my_id.direction=90+lengthdir_x(15,my_dir)
my_id.image_angle=my_id.direction-90
my_id.energie=1
my_id=instance_create(x,y,p2_bullet)
my_id.image_index=2
my_id.speed=7
my_id.direction=90-lengthdir_x(15,my_dir)
my_id.image_angle=my_id.direction-90
my_id.energie=1
my_id=instance_create(x,y,p2_bullet)
my_id.image_index=1
my_id.speed=6
my_id.direction=90+lengthdir_y(90,my_dir)
my_id.energie=0.5
my_id=instance_create(x,y,p2_bullet)
my_id.image_index=1
my_id.speed=6
my_id.direction=90-lengthdir_y(90,my_dir)
my_id.energie=0.5
reload=10
}
// --- end code ---

// ===== EVENT: keyboard V (type=5, subtype=86) =====
// --- code action ---
if image_index>0 exit
if bomb_reload=0 and elec>=200
{
my_id=instance_create(x,y,screen_shake)
sound_play(thunder)
my_id.shake_minus=0.2
elec-=200
bomb_reload=100
dir=0
repeat(12)
{
my_id=instance_create(x,y,p2_bullet)
my_id.image_index=5
my_id.energie=9
my_id.speed=6
my_id.direction=dir
my_id.image_angle=dir-90
dir+=360/12
}
repeat(36)
{
my_id=instance_create(x,y,p2_bullet)
my_id.image_index=4
my_id.energie=3
my_id.speed=4
my_id.direction=dir
my_id.image_angle=dir-90
dir+=360/36
}
repeat(72)
{
my_id=instance_create(x,y,p2_bullet)
my_id.image_index=1
my_id.energie=0.5
my_id.speed=2
my_id.direction=dir
dir+=360/72
}
}
// --- end code ---

// ===== EVENT: keyboard C (type=5, subtype=67) =====
// --- code action ---
if image_index>0 exit
if charge<45 {charge+=1 image_blend=make_color_hsv(40,charge*(255*(1/45*charge)),255)} else
{
instance_create(x,y,screen_shake)
dir=90
repeat(10)
{
if dir=90
{
shoot_speed=0
repeat (1+floor(elec*(1/100)))
{
my_id=instance_create(x,y,p2_bullet)
my_id.vspeed=-6-shoot_speed
my_id.image_index=5
my_id.energie=9
shoot_speed+=1
}
charge=0
sound_play(charge_shot)
dir+=36
}
else
{
my_id=instance_create(x,y,p2_bullet)
my_id.speed=4
my_id.direction=dir
my_id.image_index=1
my_id.energie=0.5+floor(elec*(1/300))
my_id.image_angle=my_id.direction-90
dir+=36
}
}
}
if keyboard_check(ord('C')) exit
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if keyboard_check(ord('C')) exit
if keyboard_check(ord('X')) exit
y+=3
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if keyboard_check(ord('C')) exit
if keyboard_check(ord('X')) exit
x+=3
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if keyboard_check(ord('C')) exit
if keyboard_check(ord('X')) exit
y-=3
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if keyboard_check(ord('C')) exit
if keyboard_check(ord('X')) exit
x-=3
// --- end code ---

// ===== EVENT: other intersect_boundary (type=7, subtype=1) =====
// --- code action ---
if x<5 x=5
if y<5 y=5
if x>635 x=635
if y>475 y=475
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if charge>0 
{
draw_set_alpha(charge/90)
draw_set_color(make_color_hsv(120,150+random(105),200+random(55)))
draw_circle(x-0.5,y-0.5,3+25-charge/2,0)
draw_set_alpha(1)
}
if image_index>0 
{
draw_set_alpha(image_index/27)
draw_set_color(make_color_hsv(37,150+random(105),200+random(55)))
draw_circle(x-0.5,y-0.5,4+image_index,0)
draw_set_alpha(1)
}
if start>0 {if frac(start/2)=0 draw_my_sprite() start-=1} else draw_my_sprite()
if image_index>0
{
if (round(random(4)))=1
{
points=3+random(3)
i=0
repeat (points)
{
point_x[i]=x-10+random(20)
point_y[i]=y-10+random(20)
i+=1
}
repeat (points-1)
{
i-=1
draw_set_color(make_color_hsv(140,255-random(255),255-random(100)))
draw_line(point_x[i],point_y[i],point_x[i-1],point_y[i-1])
}
}
else
{
i=0
repeat points
{
point_x[i]-=2-random(4)
point_y[i]-=2-random(4)
i+=1
}
repeat (points-1)
{
i-=1
draw_set_color(make_color_hsv(140,255-random(255),255-random(100)))
draw_line(point_x[i],point_y[i],point_x[i-1],point_y[i-1])
}
}
}
if image_index>0 exit
if charge>0 or bomb_reload>0
{
if (round(random(4)))=1
{
points=3+random(3)
i=0
repeat (points)
{
point_x[i]=-10+random(20)
point_y[i]=-10+random(20)
i+=1
}
repeat (points-1)
{
i-=1
draw_set_color(make_color_hsv(32,255-random(255),255-random(100)))
draw_line(x+point_x[i],y+point_y[i],x+point_x[i-1],y+point_y[i-1])
}
}
else
{
i=0
repeat points
{
point_x[i]-=2-random(4)
point_y[i]-=2-random(4)
i+=1
}
repeat (points-1)
{
i-=1
draw_set_color(make_color_hsv(32,255-random(255),255-random(100)))
draw_line(x+point_x[i],y+point_y[i],x+point_x[i-1],y+point_y[i-1])
}
}
}
// --- end code ---

// ===== EVENT: keyrelease C (type=10, subtype=67) =====
// --- code action ---
charge=0
image_blend=c_white
// --- end code ---
