// object twobears (index 97)
// sprite: bearboss_spr
// mask: -1
// parent: boss
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
image_xscale=8
image_yscale=8
reload1=40
my_dir=0
reload2=0
phase=0
drive=0
alarm[0]=300
amount=0
my_dir1=0
attack=0
energie=300
alpha=0
hurt_spr=tbnspr
name='"BEAR UNIT"#11:03 PM'
ready=60
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if attack=0 phase=1 else phase=2
if attack=0 attack=1 else attack=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<=0 
{
if sprite_index=deadbear and image_index>=3 and image_index<3.2
{
dir=0
player_create.shake=24
repeat (16)
{
my_id=instance_create(x-7*8,y+4*8,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
my_id=instance_create(x+7*8,y+4*8,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
}
repeat (8) {my_id=instance_create(x-7*8-32+random(64),y+4*8-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (12)
{
my_id=instance_create(x-7*8,y+4*8,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
repeat (8) {my_id=instance_create(x+7*8-32+random(64),y+4*8-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
dir=0
repeat (12)
{
my_id=instance_create(x+7*8,y+4*8,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
}
if sprite_index=deadbear exit
sprite_index=deadbear
image_index=1
sound_play(explode2)
}

if ready>1 ready-=1
if phase=0 and attack=0 and x>360 and x<400 and alarm[0]<240
{

if reload1>0 reload1-=1 else
{
reload1=40
dir=160
sound_play(expell)
repeat (5)
{
my_id=instance_create(x-16*8,y+9*8,blood_shot)
my_id.speed=4
my_id.direction=dir
dir+=10
}
dir=-20
repeat (5)
{
my_id=instance_create(x+15*8,y+9*8,blood_shot)
my_id.speed=4
my_id.direction=dir
dir+=10
}
}
}

if phase=1
{
if reload2>0 reload2-=1 else
{
sound_play(shortshot)
my_dir+=13
reload2=3

my_id=instance_create(x-15*8,y+5*8,small_blood)
my_id.speed=6
my_id.direction=130+lengthdir_x(20,my_dir)

my_id=instance_create(x-15*8,y+10*8,small_blood)
my_id.speed=6
my_id.direction=230-lengthdir_x(20,my_dir)

my_id=instance_create(x+13*8,y+5*8,small_blood)
my_id.speed=6
my_id.direction=50-lengthdir_x(20,my_dir)
my_id=instance_create(x+13*8,y+10*8,small_blood)
my_id.speed=6
my_id.direction=-50+lengthdir_x(20,my_dir)
}
}

if phase=2
{
if round(random(1))=1
{
my_id=instance_create(x-11*8,y+31.5*8,smoke)
my_id.speed=2+random(4)
my_id.direction=180-random(30)
}
if amount<60 amount+=0.2 else {amount=0 phase=0 alarm[0]=400 exit}
my_dir1+=5
if frac(my_dir1/30)=0 sound_play(softsound)
if frac(my_dir1/10)=0 
{
my_id=instance_create(x+8*8,y+13.5*8,big_blood)
my_id.direction=lengthdir_x(amount,my_dir1)
if amount<10 my_id.speed=4+(0.4*amount)
if amount>50 my_id.speed=8-(0.4*(amount-50))
if amount>=10 and amount<=50 my_id.speed=8
my_id=instance_create(x-8*8,y+13.5*8,big_blood)
my_id.direction=180+lengthdir_x(amount,my_dir1)
if amount<10 my_id.speed=4+(0.4*amount)
if amount>50 my_id.speed=8-(0.4*(amount-50))
if amount>=10 and amount<=50 my_id.speed=8
}
}

if phase=0
{
if round(random(1))=1
{
my_id=instance_create(x-11*8,y+31.5*8,smoke)
my_id.speed=2+random(4)
my_id.direction=180-random(30)
}
if x>400 {if hspeed>-4 hspeed-=0.25}
if x<360 {if hspeed<4 hspeed+=0.25}
if x>360 and x<400 {if speed>0 speed-=0.25 else speed=0}
}

if phase=1
{
if drive=0
{
if x<600 
{
if hspeed<6 hspeed+=0.25
my_id=instance_create(x-11*8,y+31.5*8,smoke)
my_id.speed=2+random(4)
my_id.direction=180-random(30)
} else drive=1
}
if drive=1
{
if x>40 {if hspeed>-6 hspeed-=0.25} else {phase=0 if attack=0 alarm[0]=700 else alarm[0]=460 drive=0}
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=deadbear
{
player_create.shake=12
my_id=instance_create(x,y,bearhalf)
my_id.hspeed=-12
my_id=instance_create(x,y,bearhalf)
my_id.image_index=1
my_id.hspeed=12
sound_play(playerdie)
instance_destroy()
my_y=8
repeat (4)
{
repeat (3) {my_id=instance_create(x-16+random(32),y-16+random(32)+8*my_y,explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
instance_create(x,y+8*my_y,smoke)
my_y+=8
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
if alpha>0 and energie>0
{
sprite=sprite_index
alpha-=0.2
image_alpha=alpha
sprite_index=hurt_spr
draw_sprite_snap()
sprite_index=sprite
image_alpha=1
}
// --- end code ---
