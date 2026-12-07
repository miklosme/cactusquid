// object squid (index 99)
// sprite: sprite2
// mask: sprite81
// parent: new_enemy
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
imdead=0
stage=0
wait=900
music_change=0
v=255
dead=0
alarm[0]=600
target_x=320
target_y=90
my_index=0
my_dir1=90
my_dir2=90
my_dir3=90
my_dir4=90
my_dir5=90
my_dir6=90
reload=0
first_leg=1
second_leg=1
third_leg=1
fourth_leg=1
image_speed=0
image_blend=c_teal
my_dist=0
mode=1
mode_reload=100
my_dir=0
tentdir1=0
image_angle=90
energie=200
i=0
shield=500
repeat(8)
{
my_i[i]=instance_create(x,y,tentacle)
i+=1
}
repeat(4)
{
my_i[i]=instance_create(x,y,armed_tentacle)
i+=1
}

//leftmost leg
my_i[0].x=x+lengthdir_x(68,image_angle+90)
my_i[0].y=y+lengthdir_y(68,image_angle+90)
my_i[0].image_angle=image_angle-180+tentdir1
my_i[1].x=x+lengthdir_x(68,image_angle+90)+lengthdir_x(58,image_angle-180+tentdir1)
my_i[1].y=y+lengthdir_y(68,image_angle+90)+lengthdir_y(58,image_angle-180+tentdir1)
my_i[1].image_angle=image_angle-180-tentdir1
my_i[8].x=x+lengthdir_x(68,image_angle+90)+lengthdir_x(58,image_angle-180+tentdir1)+lengthdir_x(58,image_angle-180-tentdir1)
my_i[8].y=y+lengthdir_y(68,image_angle+90)+lengthdir_y(58,image_angle-180+tentdir1)+lengthdir_y(58,image_angle-180-tentdir1)
my_i[8].image_angle=image_angle-180-(tentdir1*2)

//rightmost leg
my_i[2].x=x+lengthdir_x(68,image_angle-90)
my_i[2].y=y+lengthdir_y(68,image_angle-90)
my_i[2].image_angle=image_angle-180-tentdir1
my_i[3].x=x+lengthdir_x(68,image_angle-90)+lengthdir_x(58,image_angle-180-tentdir1)
my_i[3].y=y+lengthdir_y(68,image_angle-90)+lengthdir_y(58,image_angle-180-tentdir1)
my_i[3].image_angle=image_angle-180+tentdir1
my_i[9].x=x+lengthdir_x(68,image_angle-90)+lengthdir_x(58,image_angle-180-tentdir1)+lengthdir_x(58,image_angle-180+tentdir1)
my_i[9].y=y+lengthdir_y(68,image_angle-90)+lengthdir_y(58,image_angle-180-tentdir1)+lengthdir_y(58,image_angle-180+tentdir1)
my_i[9].image_angle=image_angle-180-(tentdir1*2)

//middleleft leg
my_i[4].x=x+lengthdir_x(32,image_angle+90)
my_i[4].y=y+lengthdir_y(32,image_angle+90)
my_i[4].image_angle=image_angle-180-(tentdir1*0.75)
my_i[5].x=x+lengthdir_x(32,image_angle+90)+lengthdir_x(58,image_angle-180-(tentdir1*0.75))
my_i[5].y=y+lengthdir_y(32,image_angle+90)+lengthdir_y(58,image_angle-180-(tentdir1*0.75))
my_i[5].image_angle=image_angle+(tentdir1*0.75)
my_i[10].x=x+lengthdir_x(32,image_angle+90)+lengthdir_x(58,image_angle-180-(tentdir1*0.75))+lengthdir_x(58,image_angle-180+(tentdir1*0.75))
my_i[10].y=y+lengthdir_y(32,image_angle+90)+lengthdir_y(58,image_angle-180-(tentdir1*0.75))+lengthdir_y(58,image_angle-180+(tentdir1*0.75))
my_i[10].image_angle=image_angle-180-(tentdir1*1.5)

//middleright leg
my_i[6].x=x+lengthdir_x(32,image_angle-90)
my_i[6].y=y+lengthdir_y(32,image_angle-90)
my_i[6].image_angle=image_angle-180+(tentdir1*0.75)
my_i[7].x=x+lengthdir_x(32,image_angle-90)+lengthdir_x(58,image_angle-180+(tentdir1*0.75))
my_i[7].y=y+lengthdir_y(32,image_angle-90)+lengthdir_y(58,image_angle-180+(tentdir1*0.75))
my_i[7].image_angle=image_angle-180-(tentdir1*0.75)
my_i[11].x=x+lengthdir_x(32,image_angle-90)+lengthdir_x(58,image_angle-180+(tentdir1*0.75))+lengthdir_x(58,image_angle-180-(tentdir1*0.75))
my_i[11].y=y+lengthdir_y(32,image_angle-90)+lengthdir_y(58,image_angle-180+(tentdir1*0.75))+lengthdir_y(58,image_angle-180-(tentdir1*0.75))
my_i[11].image_angle=image_angle-180-(tentdir1*1.5)
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
instance_create(320,240,clear_china)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if dead=1 exit
target_x=random(640)
target_y=random(380)
alarm[0]=600
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if music_change=0
{
if v>0 v-=1
jbfmod_set_master_volume(v)
if v=0 {jbfmod_load_song(1,"m4srb_loop.xm") jbfmod_play_song(1) jbfmod_set_master_volume(155) music_change=1 bg_lay.on=1}
exit
}
image_blend=make_color_hsv(120,200,150+random(75))
image_angle=90-hspeed*12
if imdead=1 {depth=2 if y>800 instance_destroy() if round(random(100))=1 {instance_create(x-36+random(72),y-random(96),explosion) sound_play(expl2_snd) instance_create(x,y,screen_shake)} if round(random(50))=1 {instance_create(x-36+random(72),y-random(96),smaller_explosion) sound_play(expl1_snd)} if round(random(10))=1 {instance_create(x-36+random(72),y-random(96),mini_explosion)} if round(random(15))=1 {instance_create(x-36+random(72),y-random(96),smallest_explosion) sound_play(expl3_snd)} if vspeed<3 vspeed+=0.01 exit}
motion_add(point_direction(x,y,target_x,target_y),0.01)
if speed>1 speed=1
if point_distance(x,y,target_x,target_y)<3 and dead=0
{
target_x=random(640)
target_y=random(380)
alarm[0]=600
}
if first_leg=0 and second_leg=0 and third_leg=0 and fourth_leg=0
{
stage=2
target_x=320
target_y=120
}
if round(random(600))=1 image_speed=0.25

//shooting code
if wait>0 wait-=1

if shield<=0 and stage=0
{
shield+=250
wait=300
if mode<7 mode+=1 else stage=1
}

if stage=1 and wait=0
{
if mode_reload>0 mode_reload-=1 else {mode=1+floor(random(4)) mode_reload=1200 wait=100}
}

if mode=0 or wait>0
{
if my_dist<30 my_dist+=1 if my_dist>30 my_dist-=1
tentdir1=lengthdir_x(my_dist,my_dir)
if global.my_player=player2 my_dir+=3 else my_dir+=1.6
}

if mode=1 and wait=0
{
if my_dist<55 my_dist+=1 if my_dist>55 my_dist-=1
tentdir1=lengthdir_x(my_dist,my_dir)
if global.my_player=player2 my_dir+=2 else my_dir+=0.6
}

if mode=2 and wait=0
{
if my_dist<15 my_dist+=1 if my_dist>15 my_dist-=1
tentdir1=lengthdir_x(my_dist,my_dir)
if global.my_player=player2 my_dir+=10 else my_dir+=5.2
}

if mode=3 and wait=0
{
if my_dist<80 my_dist+=1 if my_dist>80 my_dist-=1
tentdir1=lengthdir_x(my_dist,my_dir)
if global.my_player=player2 my_dir+=0.5 else my_dir+=0.26
}

if mode=4 and wait=0
{
if my_dist<65 my_dist+=1 if my_dist>65 my_dist-=1
tentdir1=lengthdir_x(my_dist,my_dir)
if global.my_player=player2 my_dir+=1 else my_dir+=0.6
}

if mode=5 and wait=0
{
if my_dist<25 my_dist+=1 if my_dist>25 my_dist-=1
tentdir1=lengthdir_x(my_dist,my_dir)
if global.my_player=player2 my_dir+=1 else my_dir+=0.6
}

if mode=6 and wait=0
{
if my_dist<10 my_dist+=1 if my_dist>10 my_dist-=1
tentdir1=lengthdir_x(my_dist,my_dir)
if global.my_player=player2 my_dir+=3 else my_dir+=1.6
}

if mode=7 and wait=0
{
if my_dist<80 my_dist+=1 if my_dist>80 my_dist-=1
tentdir1=lengthdir_x(my_dist,my_dir)
if global.my_player=player2 my_dir+=0.25 else my_dir+=0.1275
}
if my_dir>360 my_dir-=360


//leftmost leg
if first_leg=1
{
dead=0
i=0
repeat 2
{
if !instance_exists(my_i[i]) dead=1
i+=1
}
if !instance_exists(my_i[8]) dead=1
if dead=1
{
first_leg=0
with my_i[0] instance_destroy()
with my_i[1] instance_destroy()
with my_i[8] instance_destroy()
}
else
{
my_i[0].x=x+lengthdir_x(68,image_angle+90)
my_i[0].y=y+lengthdir_y(68,image_angle+90)
my_i[0].image_angle=image_angle-180+tentdir1
my_i[1].x=x+lengthdir_x(68,image_angle+90)+lengthdir_x(58,image_angle-180+tentdir1)
my_i[1].y=y+lengthdir_y(68,image_angle+90)+lengthdir_y(58,image_angle-180+tentdir1)
my_i[1].image_angle=image_angle-180-tentdir1
my_i[8].x=x+lengthdir_x(68,image_angle+90)+lengthdir_x(58,image_angle-180+tentdir1)+lengthdir_x(58,image_angle-180-tentdir1)
my_i[8].y=y+lengthdir_y(68,image_angle+90)+lengthdir_y(58,image_angle-180+tentdir1)+lengthdir_y(58,image_angle-180-tentdir1)
my_i[8].image_angle=image_angle-180-(tentdir1*2)
}
}

if second_leg=1
{
dead=0
i=2
repeat 2
{
if !instance_exists(my_i[i]) dead=1
i+=1
}
if !instance_exists(my_i[9]) dead=1
if dead=1
{
second_leg=0
with my_i[2] instance_destroy()
with my_i[3] instance_destroy()
with my_i[9] instance_destroy()
}
else
{
//rightmost leg
my_i[2].x=x+lengthdir_x(68,image_angle-90)
my_i[2].y=y+lengthdir_y(68,image_angle-90)
my_i[2].image_angle=image_angle-180-tentdir1
my_i[3].x=x+lengthdir_x(68,image_angle-90)+lengthdir_x(58,image_angle-180-tentdir1)
my_i[3].y=y+lengthdir_y(68,image_angle-90)+lengthdir_y(58,image_angle-180-tentdir1)
my_i[3].image_angle=image_angle-180+tentdir1
my_i[9].x=x+lengthdir_x(68,image_angle-90)+lengthdir_x(58,image_angle-180-tentdir1)+lengthdir_x(58,image_angle-180+tentdir1)
my_i[9].y=y+lengthdir_y(68,image_angle-90)+lengthdir_y(58,image_angle-180-tentdir1)+lengthdir_y(58,image_angle-180+tentdir1)
my_i[9].image_angle=image_angle-180+(tentdir1*2)
}
}

if third_leg=1
{
dead=0
i=4
repeat 2
{
if !instance_exists(my_i[i]) dead=1
i+=1
}
if !instance_exists(my_i[10]) dead=1
if dead=1
{
third_leg=0
with my_i[4] instance_destroy()
with my_i[5] instance_destroy()
with my_i[10] instance_destroy()
}
else
{
//middleleft leg
my_i[4].x=x+lengthdir_x(32,image_angle+90)
my_i[4].y=y+lengthdir_y(32,image_angle+90)
my_i[4].image_angle=image_angle-180-(tentdir1*0.75)
my_i[5].x=x+lengthdir_x(32,image_angle+90)+lengthdir_x(58,image_angle-180-(tentdir1*0.75))
my_i[5].y=y+lengthdir_y(32,image_angle+90)+lengthdir_y(58,image_angle-180-(tentdir1*0.75))
my_i[5].image_angle=image_angle-180+(tentdir1*0.75)
my_i[10].x=x+lengthdir_x(32,image_angle+90)+lengthdir_x(58,image_angle-180-(tentdir1*0.75))+lengthdir_x(58,image_angle-180+(tentdir1*0.75))
my_i[10].y=y+lengthdir_y(32,image_angle+90)+lengthdir_y(58,image_angle-180-(tentdir1*0.75))+lengthdir_y(58,image_angle-180+(tentdir1*0.75))
my_i[10].image_angle=image_angle-180-(tentdir1*1.5+75)
}
}

if fourth_leg=1
{
dead=0
i=4
repeat 2
{
if !instance_exists(my_i[i]) dead=1
i+=1
}
if !instance_exists(my_i[11]) dead=1
if dead=1
{
fourth_leg=0
with my_i[6] instance_destroy()
with my_i[7] instance_destroy()
with my_i[11] instance_destroy()
}
else
{
//middleright leg
my_i[6].x=x+lengthdir_x(32,image_angle-90)
my_i[6].y=y+lengthdir_y(32,image_angle-90)
my_i[6].image_angle=image_angle-180+(tentdir1*0.75)
my_i[7].x=x+lengthdir_x(32,image_angle-90)+lengthdir_x(58,image_angle-180+(tentdir1*0.75))
my_i[7].y=y+lengthdir_y(32,image_angle-90)+lengthdir_y(58,image_angle-180+(tentdir1*0.75))
my_i[7].image_angle=image_angle-180-(tentdir1*0.75)
my_i[11].x=x+lengthdir_x(32,image_angle-90)+lengthdir_x(58,image_angle-180+(tentdir1*0.75))+lengthdir_x(58,image_angle-180-(tentdir1*0.75))
my_i[11].y=y+lengthdir_y(32,image_angle-90)+lengthdir_y(58,image_angle-180+(tentdir1*0.75))+lengthdir_y(58,image_angle-180-(tentdir1*0.75))
my_i[11].image_angle=image_angle-180+(tentdir1*1.5+75)
}
}

if reload>0 reload-=1
if first_leg=0 and second_leg=0 and third_leg=0 and fourth_leg=0
{
if my_index<4 {my_index+=0.25 exit}
if reload>0 exit
my_dir1+=1
my_dir2+=2
my_dir3+=3
my_dir4-=1.25
my_dir5-=2.5
my_dir6-=3.75

my_id=instance_create(x+lengthdir_x(27,image_angle-180),y+lengthdir_y(27,image_angle-180),big_new_bullet)
my_id.direction=my_dir1+90
my_id.speed=2
my_id=instance_create(x+lengthdir_x(27,image_angle-180),y+lengthdir_y(27,image_angle-180),big_new_bullet)
my_id.direction=my_dir2+90
my_id.speed=2
my_id=instance_create(x+lengthdir_x(27,image_angle-180),y+lengthdir_y(27,image_angle-180),big_new_bullet)
my_id.direction=my_dir3+90
my_id.speed=2
my_id=instance_create(x+lengthdir_x(27,image_angle-180),y+lengthdir_y(27,image_angle-180),big_new_bullet)
my_id.direction=-my_dir1+90
my_id.speed=2
my_id=instance_create(x+lengthdir_x(27,image_angle-180),y+lengthdir_y(27,image_angle-180),big_new_bullet)
my_id.direction=-my_dir2+90
my_id.speed=2
my_id=instance_create(x+lengthdir_x(27,image_angle-180),y+lengthdir_y(27,image_angle-180),big_new_bullet)
my_id.direction=-my_dir3+90
my_id.speed=2
my_id=instance_create(x+lengthdir_x(27,image_angle-180),y+lengthdir_y(27,image_angle-180),big_new_bullet)
my_id.direction=my_dir4+90
my_id.speed=2
my_id=instance_create(x+lengthdir_x(27,image_angle-180),y+lengthdir_y(27,image_angle-180),big_new_bullet)
my_id.direction=my_dir5+90
my_id.speed=2
my_id=instance_create(x+lengthdir_x(27,image_angle-180),y+lengthdir_y(27,image_angle-180),big_new_bullet)
my_id.direction=my_dir6+90
my_id.speed=2
my_id=instance_create(x+lengthdir_x(27,image_angle-180),y+lengthdir_y(27,image_angle-180),big_new_bullet)
my_id.direction=-my_dir4+90
my_id.speed=2
my_id=instance_create(x+lengthdir_x(27,image_angle-180),y+lengthdir_y(27,image_angle-180),big_new_bullet)
my_id.direction=-my_dir5+90
my_id.speed=2
my_id=instance_create(x+lengthdir_x(27,image_angle-180),y+lengthdir_y(27,image_angle-180),big_new_bullet)
my_id.direction=-my_dir6+90
my_id.speed=2
reload=10
}
// --- end code ---

// ===== EVENT: collision with p2_bullet (type=4, subtype=66) =====
// --- code action ---
if stage=0
{
if shield-other.energie>0 shield-=other.energie else shield=0
}

if stage=2
{
if energie-other.energie>0 energie-=other.energie else imdead=1
}
with other {if image_index<4 {my_id=instance_create(x,y,blow) my_id.image_blend=c_yellow} else instance_create(x,y,smallest_explosion) instance_destroy()}
// --- end code ---

// ===== EVENT: collision with shot (type=4, subtype=8) =====
// --- code action ---
if other.dangerous=0 or squid.wait>0 exit
if stage=0
{
if shield>0 shield-=1
}

if stage=2
{
if energie>0 energie-=1 else imdead=1
}
with other instance_destroy()
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(mask_index,my_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_sprite_ext(sprite_index,image_index,x+lengthdir_x(50,image_angle),y+lengthdir_y(50,image_angle),image_xscale,image_yscale,image_angle,c_red,image_alpha)
draw_sprite_ext(sprite_index,image_index,x+lengthdir_x(84,image_angle),y+lengthdir_y(84,image_angle),image_xscale,image_yscale,image_angle,c_red,image_alpha)
// --- end code ---
