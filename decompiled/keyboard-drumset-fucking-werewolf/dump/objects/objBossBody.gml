// object objBossBody (index 30)
// sprite: sprBosstorso
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=3
image_yscale=3
head1=1
head2=1
image_speed=0.12
index=0
alarm[0]=100
spit=0
instance_create(x-142*image_xscale,y-150*image_yscale,objMinigun)
instance_create(x-49*image_xscale,y-125*image_yscale,objHatch)

instance_create(x-170*image_xscale,y-240*image_yscale,objBossHead)
head2=instance_create(x-93*image_xscale,y-15*image_yscale,objBossHeadMask)
global.mortal=1
global.tries=3

shake=0

throatblood=400
dir=0

exploded=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
spit=3
alarm[0]=600
index=0
my_id=instance_create(x-116*image_xscale,y-32*image_yscale,objEye)
my_id.direction=106
my_id.speed=5+spit*3
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(240))=2 {
instance_create(random(room_width),room_height+96,objHouseFloatAni)
}

if round(random(50))=2 {
instance_create(random(room_width),room_height+96,objHouseFloat)
}

if !instance_exists(objBossHead) {
if exploded=0 {exploded=1 sound_play(sndBossDie)}
if round(random(12))=2 {
shake=5+random(15)
myx=x-random(150*image_xscale)
myy=y-random(240*image_yscale)
repeat (12) {
my_id=instance_create(myx-64+random(128),myy-64+random(128),objSmoke)
my_id.direction=random(360)
my_id.image_angle=my_id.direction
my_id.speed=random(3)
my_id.image_blend=merge_color(c_yellow,c_orange,random(1))
my_id.image_xscale=4
my_id.image_yscale=4
my_id.image_speed=0.2
}
}
y+=1
objMinigun.my_x=-shake+random(shake*2)
objMinigun.my_y=-shake+random(shake*2)
objHatch.shake=shake
with objHatch y+=1
with objMinigun y+=1
head2.x=x-93*image_xscale-shake+random(shake*2)
head2.y=y-15*image_yscale-shake+random(shake*2)
exit
}

if throatblood>0 {
throatblood-=1
if throatblood=145 {
repeat (12) {
my_id=instance_create(x-108*image_xscale,y-133*image_yscale,objSmoke)
my_id.direction=random(360)
my_id.image_angle=my_id.direction
my_id.speed=random(3)
my_id.image_blend=merge_color(c_maroon,c_red,random(1))
my_id.image_xscale=3
my_id.image_yscale=3
my_id.image_speed=0.2
}
}
if throatblood<100 {
if frac(throatblood*0.5)=0 {
my_id=instance_create(x-108*image_xscale,y-133*image_yscale,objThroatBlood)
my_id.direction=170-throatblood*0.35
my_id.speed=10+throatblood*0.05
}
} 
} else throatblood=700
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if shake>0 shake-=1
draw_sprite_ext(sprBossarm,0,x-119*image_xscale+lengthdir_y(12,dir),y-98*image_yscale+abs(lengthdir_x(8,dir)),image_xscale,image_yscale,lengthdir_x(3,dir),image_blend,image_alpha)
draw_sprite_ext(sprite_index,image_index,x-shake+random(shake*2),y-shake+random(shake*2),image_xscale,image_yscale,image_angle,image_blend,image_alpha)
if index<5.9 index+=0.1 else {
index=0
if spit>0 {
spit-=1
my_id=instance_create(x-120*image_xscale,y-38*image_yscale,objEye)
my_id.direction=106
my_id.speed=5+spit*3
}
}
if instance_exists(objBossHeadMask) {
if spit<=0 draw_sprite_ext(sprBosshead01,floor(index),x-93*image_xscale-shake+random(shake*2),y-15*image_yscale-shake+random(shake*2),image_xscale,image_yscale,image_angle,image_blend,image_alpha) else {
draw_sprite_ext(sprBossHeadSpit,floor(index),x-93*image_xscale-shake+random(shake*2),y-15*image_yscale-shake+random(shake*2),image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
} else draw_sprite_ext(sprBossheadDead,floor(index),x-93*image_xscale-shake+random(shake*2),y-15*image_yscale-shake+random(shake*2),image_xscale,image_yscale,image_angle,image_blend,image_alpha)

with objThroatBlood {
draw_sprite_ext(sprite_index,image_index,x-2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x+2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y-2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y+2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
}

with objThroatBlood {
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}

i=0
repeat (global.tries) {
draw_sprite_ext(sprLifecontra,0,view_xview[0]+48+i*32,view_yview[0]+32,2,2,0,c_white,1)
i+=1
}

dir+=3
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
head1=0
head2=0
repeat (16) {
my_id=instance_create(x-102*image_xscale,y-110*image_yscale,objSmoke)
my_id.direction=115+random(60)
my_id.speed=10+random(5)
my_id.image_angle=my_id.direction
my_id.image_xscale=5+random(2)
my_id.image_yscale=5+random(2)
my_id.friction=0.5-random(0.25)
my_id.image_blend=make_color_hsv(0,255,255-random(50))
}
// --- end code ---
