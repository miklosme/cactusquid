// object player (index 0)
// sprite: chopper_spr
// mask: chopper_msk
// parent: player_obj
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
reload=0
i=0
repeat 121
{
my_x[i]=x
my_y[i]=y
i+=1
}
i=20
repeat 3
{
my_id=instance_create(x,y,option)
my_id.number=i
i+=20
}
check_x=x
check_y=y
bombs=1
rage=0
invincible=160
missiles=3
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
player_create.shake=12
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
instance_create(x,y,fade_out)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if invincible>0 invincible-=1
if reload>0 reload-=1
if check_x<x or check_x>x or check_y>y or check_y<y
{
i=120
if vspeed<0
{
repeat 120
{
my_x[i]=x
my_y[i]=y
i-=1
}
}
else
{
repeat 120
{
my_x[i]=my_x[i-1]
my_y[i]=my_y[i-1]
i-=1
}
}
my_x[0]=x
my_y[0]=y
}
check_x=x
check_y=y

if rage>0
{
rage-=1
if frac(rage*0.25)=0
{
player_create.shake=4.5
sound_play(shoot)
my_id=instance_create(x+40,y,firebullet)
my_id.hspeed=6
my_id.direction-=-15+random(30)
with option
{
my_id=instance_create(x+16,y,bullet)
my_id.hspeed=16
my_id.image_blend=c_yellow
my_id.direction-=-8+random(16)
}
}
}

if y>416 and speed=0 and room=room0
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
with option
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
with option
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
instance_destroy()
with option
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
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(12)
}
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=8) =====
// --- code action ---
if other.energie<=0 or invincible>0 exit
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(12)
}
sound_play(playerdie)
instance_destroy()
with option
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

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if speed>0 exit
if rage>0 exit
if reload=0
{
my_id=instance_create(x+40,y,bullet)
my_id.hspeed=12
my_id.image_blend=c_yellow
my_id.direction-=-4+random(8)
reload=8
sound_play(shoot)
}
// --- end code ---

// ===== EVENT: keyboard X (type=5, subtype=88) =====
// --- code action ---
if speed>0 exit
if rage>0 exit
if reload=0 and missiles>0
{
missiles-=1
my_id=instance_create(x+48,y,missile)
my_id.hspeed=12
my_id.direction-=-4+random(8)
reload=60
sound_play(explode)
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if speed>0 exit
if y<450 y+=4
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
sound_play(playerdie)
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
instance_destroy()
with option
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
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(12)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if frac(invincible*0.5)=0 draw_sprite_snap()
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
if rage>0 exit
if bombs<=0 exit
bombs-=1
rage=160
// --- end code ---
