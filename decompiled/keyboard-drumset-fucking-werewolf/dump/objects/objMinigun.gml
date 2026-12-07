// object objMinigun (index 42)
// sprite: sprMinigun
// mask: -1
// parent: -100
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
on=0
image_speed=0
alarm[0]=500
image_xscale=3
image_yscale=3
reload=0
index=0
my_x=0
my_y=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objBossHead) {on=0 exit}

if on=1 {
if image_angle<90 image_angle+=1 else on=2
if image_angle>45 {
if image_speed<1 image_speed+=(1/45)
}
}
if on=2 {
if image_angle>-15 image_angle-=0.5 else {on=0 alarm[0]=400}
if reload>0 reload-=1 else {
my_id=instance_create(x+lengthdir_x(94,image_angle+159),y+lengthdir_y(94,image_angle+159),objBossBullet)
my_id.direction=image_angle-180-5+random(10)
my_id.image_angle=my_id.direction
my_id.speed=48
reload=2
}
}
if on=0 {
if image_speed>0.02 image_speed*=0.967 else { image_speed=0
if image_angle<0 image_angle+=1
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x+my_x,y+my_y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
my_x=0
my_y=0
if on=2 {my_x=-3+random(6) my_y=-3+random(6) draw_sprite_ext(sprFlame,random(1000),x+my_x+lengthdir_x(86,image_angle+155),y+my_y+lengthdir_y(86,image_angle+155),3+random(2),3+random(1),image_angle,image_blend,image_alpha)}
// --- end code ---
