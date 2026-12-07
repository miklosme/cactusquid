// object eggboss_center (index 120)
// sprite: eggboss_guns
// mask: -1
// parent: boss
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_xscale=8
image_yscale=8
alpha=0
hurt_spr=weggboss
energie=400
top=instance_create(x,y,eggboss_top)
bottom=instance_create(x,y,eggboss_bottom)
alarm[0]=220
next=0
reload=0
my_y=y
open=0
my_dir=0
my_y2=0
on=0
shootdir=0
image_index=3
limit=400
name='"ENIGMA UNIT"#11:57 PM'
ready=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if next=0
{
if image_index<3 image_index+=1 else image_index=0 
open=1
next=1
alarm[0]=80
exit
}
if next=1
{
on=1
next=2
alarm[0]=300
if image_index=3 reload=300
exit
}
if next=2 {on=0 open=0 limit=energie alarm[0]=220 next=0 reload=0 exit}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<=0
{
if my_y2=0 {instance_destroy() my_id=instance_create(x+4,y,eggboss_enigma) my_id.my_dir=my_dir my_id.my_y=my_y exit}
}

if open=1
{
if my_y2<32 my_y2+=2
}
else
{
if energie>0 energie=limit
if my_y2>0 my_y2-=2
}

y=my_y-my_y2+lengthdir_x(12,my_dir)
top.y=y-my_y2*2
top.x=x
bottom.y=my_y+lengthdir_x(12,my_dir)
bottom.x=x
my_dir+=2
if x>480 {x-=2 exit}
ready=1
if on=1
{
if image_index=0
{
if reload>0 reload-=1 else
{
reload=30
my_id=instance_create(x-32,y,blood_missile)
my_id.hspeed=-2
sound_play(expell2)
}
}

if image_index=1
{
if reload>0 reload-=1 else
{
reload=35
dir=140-random(20)
repeat (5)
{
my_id=instance_create(x-32,y,blood_shot)
my_id.direction=dir
my_id.speed=3
if instance_exists(player_obj) my_id.gravity_direction=point_direction(x,y,player_obj.x,player_obj.y) else my_id.gravity_direction=210
my_id.gravity=0.120
dir+=25
}
with blood_shot {if instance_exists(player_obj) gravity_direction=point_direction(x,y,player_obj.x,player_obj.y)}
sound_play(expell2)
}
}


if image_index=2
{
if reload>0 reload-=1 else
{
reload=30
dir=-15-floor(random(45))
sound_play(expell)
repeat (7)
{
my_id=instance_create(x+48,y,blood_bomb)
my_id.gravity_direction=170
my_id.gravity=0.05
my_id.direction=dir
my_id.speed=3
dir+=7
}
}
}

if image_index=3
{
if reload>0 reload-=1
if reload>175 and frac(reload*0.125)=0
{
sound_play(shortshot)
i=0
repeat (12)
{
my_id=instance_create(x,y,small_blood)
my_id.direction=shootdir+i*(360/12)
my_id.speed=4
i+=1
}
shootdir+=5
}

if reload>0 and reload<125 and frac(reload*0.125)=0
{
sound_play(shortshot)
i=0
repeat (12)
{
my_id=instance_create(x,y,small_blood)
my_id.direction=shootdir+i*(360/12)
my_id.speed=4
i+=1
}
shootdir-=5
}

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

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
energie=0
// --- end code ---
