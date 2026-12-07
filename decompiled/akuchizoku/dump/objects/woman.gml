// object woman (index 53)
// sprite: rocketship_spr
// mask: sprite72
// parent: player_obj
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
reload=0
image_speed=0.5
my_id2=instance_create(x+40,y,gaim)
my_id2.my_y=-21
my_id1=instance_create(x+40,y,gaim)
my_id1.my_y=0
my_id1.my_x=20
my_id3=instance_create(x+40,y,gaim)
my_id3.my_y=21
bullets=5
bombs=1
bomb_dir=0
invincible=160
lasers=3
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
global.completed=1
instance_create(x,y,fade_out)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if invincible>0 invincible-=1
if reload>0 reload-=1
if reload=25 or reload=20 or reload=15 or reload=10 or reload=5
{
if my_id2.target>1
{
player_create.sh2=1
dir=20-reload
my_speed=16-reload*0.1
my_id=instance_create(x,y-20,wbullet)
my_id.direction=dir
my_id.speed=my_speed
my_id.target=my_id2
dir+=12/bullets
my_speed-=0.5
}

if my_id3.target>1
{
player_create.sh2=1
dir=20-reload
my_speed=16-reload*0.1
my_id=instance_create(x,y+12,wbullet)
my_id.direction=-dir
my_id.speed=my_speed
my_id.target=my_id3
my_speed-=0.5
dir-=12/bullets
}

if my_id1.target>1
{
dir=reload-20
if dir=0
{
player_create.sh2=1
my_id=instance_create(x+37,y-4,wbullet)
my_id.direction=dir
my_id.speed=16
my_id.target=my_id1
}
else
{
player_create.sh2=1
my_id=instance_create(x+37,y-4,wbullet)
my_id.direction=-dir
my_id.speed=12+reload*0.1
my_id.target=my_id1
my_id=instance_create(x+37,y-4,wbullet)
my_id.direction=dir
my_id.speed=12+reload*0.1
my_id.target=my_id1
}
dir+=25/(bullets-1)
}
}

if reload=0 reload=45

if y>416 and room=room0
{
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(12)
}
sound_play(playerdie)
instance_destroy()
with gaim
{
instance_destroy()
dir=random(360)
repeat (5)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=1
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/5
}
}
dir=0
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
}
if bomb_dir>0
{
if frac(reload/4)=0
{
player_create.bsnd1=1
my_id=instance_create(x,y,bombbullet)
my_id.direction=bomb_dir
my_id.on=3
my_id.speed=4
my_id.friction=0.05
bomb_dir-=45
}
}
// --- end code ---

// ===== EVENT: collision with skeleton (type=4, subtype=129) =====
// --- code action ---
if invincible>0 exit
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(12)
}
sound_play(playerdie)
instance_destroy()
with gaim
{
instance_destroy()
dir=random(360)
repeat (5)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=1
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/5
}
}
dir=0
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
// --- end code ---

// ===== EVENT: collision with enemy_shot (type=4, subtype=9) =====
// --- code action ---
if invincible>0 exit
sound_play(playerdie)
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(12)
}
instance_destroy()
with gaim
{
instance_destroy()
dir=random(360)
repeat (5)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=1
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/5
}
}
dir=0
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=8) =====
// --- code action ---
if invincible>0 exit
if other.energie<=0 exit
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(12)
}
sound_play(playerdie)
instance_destroy()
with gaim
{
instance_destroy()
dir=random(360)
repeat (5)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=1
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/5
}
}
dir=0
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
// --- end code ---

// ===== EVENT: keyboard C (type=5, subtype=67) =====
// --- code action ---
if reload<=45 and lasers>0
{
lasers-=1
sound_play(lasersnd)
my_id=instance_create(x+56,y-4,laser)
my_id.master=id
reload=60
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if speed>0 exit
if y<460 y+=4
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if speed>0 exit
if x<624 x+=4
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if speed>0 exit
if y>16 y-=4
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if speed>0 exit
if x>16 x-=4
// --- end code ---

// ===== EVENT: other user0 (type=7, subtype=10) =====
// --- code action ---
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(12)
}
sound_play(playerdie)
instance_destroy()
with gaim
{
instance_destroy()
dir=random(360)
repeat (5)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=1
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/5
}
}
dir=0
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if frac(invincible*0.5)=0 draw_sprite_snap()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if my_id1.on=0 and my_id1.speed=0
{
sound_play(launch)
my_id1.find_enemy=1
my_id1.hspeed=16
my_id1.reload=30
exit
}
if my_id2.on=0 and my_id2.speed=0
{
sound_play(launch)
my_id2.find_enemy=1
my_id2.hspeed=16
my_id2.reload=30
exit
}
if my_id3.on=0 and my_id3.speed=0
{
sound_play(launch)
my_id3.find_enemy=1
my_id3.hspeed=16
my_id3.reload=30
exit
}
// --- end code ---

// ===== EVENT: keypress X (type=9, subtype=88) =====
// --- code action ---
if my_id1.find_enemy=1 
{
my_id1.find_enemy=0
exit
}
if my_id2.find_enemy=1 
{
my_id2.find_enemy=0
exit
}
if my_id3.find_enemy=1 
{
my_id3.find_enemy=0
exit
}
// --- end code ---

// ===== EVENT: keypress V (type=9, subtype=86) =====
// --- code action ---
if bomb_dir>0 exit
if bombs>0 bombs-=1 else exit
bomb_dir=360
// --- end code ---
