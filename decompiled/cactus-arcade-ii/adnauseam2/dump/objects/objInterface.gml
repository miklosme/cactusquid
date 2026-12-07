// object objInterface (index 40)
// sprite: sprPowerUp
// mask: -1
// parent: -100
// solid=0 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if instance_exists(objPlayer)
{
with objPlayer
{
draw_sprite_ext(sprCenterSpr,image_index*(7/5),320+((320-x)*0.2),240+((240-y)*0.2),0.5,0.5,image_angle,image_blend,0.2)
i=0
dir=90
repeat floor(energie*0.1)+1
{
if energie<(i+1)*10 length=frac((energie-10)*0.1) else length=1
draw_sprite_ext(sprCenterSpr,image_index*(7/5)+i,320+((320-x)*0.2)+lengthdir_x(128*length,dir),240+((240-y)*0.2)+lengthdir_y(128*length,dir),0.35*length,0.35*length,image_angle,image_blend,0.2)
i+=1
dir+=36
}
}
i=0
if objGameplay.level>20 and objGameplay.level<41 color=c_dkgray
if objGameplay.level<21 or objGameplay.level>40 color=c_white
repeat global.add
{
draw_sprite_ext(sprite_index,image_index+i,220+i*100,450,0.9+random(0.02),0.9+random(0.02),0,color,0.2)
i+=1
}
}
// --- end code ---
