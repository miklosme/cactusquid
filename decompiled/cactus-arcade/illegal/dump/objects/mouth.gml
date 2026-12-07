// object mouth (index 42)
// sprite: sprite27
// mask: -1
// parent: boss
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=1 image_blend=c_red else image_blend=global.color
start=0
image_speed=0
text[0]="WHO ARE YOU?"
text[1]="WHERE AM I?"
text[2]="DON'T COME ANY CLOSER!"
text[3]="PLEASE DON'T HURT ME!"
text[4]="I'M SORRY!"
text[5]="STOP IT! PLEASE!"
text[6]="I DON'T WANT TO DIE!"
text[7]="MAMA! I'M SCARED!"
text[8]="WHY ARE YOU DOING THIS?"
text[9]="MY EYES! I CAN'T SEE!"
text[10]="IT HURTS!"
text[11]="I'M BLIND! I'M BLIND!"
text[12]="I DON'T WANT TO DIE!"
reload=0
shoot_text="WHO ARE YOU?"
letter=0
image_angle=180
image_xscale=0
image_yscale=0
energie=320
change=2.5
sound[0]=s1
sound[1]=s2
sound[2]=s3
sound[3]=s4
sound[5]=s5
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
sound_play(die)
sound_play(die2)
dir=0 
repeat (12)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=4
my_bullet.direction=dir
dir+=30
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
dir=5 
repeat (18)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=6
my_bullet.direction=dir
dir+=20
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
reload=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if instance_exists(eye) shoot_text=text[1+floor(random(8))] else {shoot_text=text[floor(9+random(4))]}
letter=0
reload=0
image_index=2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_xscale<1
{
if start=1
{
image_xscale+=0.02
image_yscale+=0.02
}
exit
}

if shoot_text="" {image_speed=0 image_index=0} 
if instance_exists(player) {if instance_exists(eye) image_angle=point_direction(x,y,player.x,player.y) else 
{
if image_angle<110 change=2.5
if image_angle>250 change=-2.5
image_angle+=change
}
}

image_alpha=0.5+random(0.5)
image_xscale=0.9+random(0.1)
image_yscale=0.9+random(0.1)
if letter<=string_length(shoot_text) and reload=0
{
image_speed=1/4
myi=instance_create(x+lengthdir_x(64,image_angle),y+lengthdir_y(64,image_angle),shoot_letter)
myi.my_letter=string_copy(shoot_text,letter+1,1)
myi.direction=image_angle
myi.speed=8
if myi.my_letter="" or myi.my_letter=" " nothing=1 else sound_play(sound[floor(random(5))])
letter+=1
reload=1
if letter<=string_length(shoot_text) alarm[1]=5 else {shoot_text="" alarm[0]=360}
}
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=2) =====
// --- code action ---
with other instance_destroy()
if instance_exists(eye) exit
if energie>0 energie-=1 else instance_destroy()
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
shoot_text=""
alarm[0]=60
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
energie=320
// --- end code ---
