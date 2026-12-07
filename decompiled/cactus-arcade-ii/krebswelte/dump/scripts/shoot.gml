if reload>0 exit
if ammo>0 ammo-=1 else exit
reload=global.rate
my_angle=90-image_xscale*90
if keyboard_check(vk_up) my_angle=90
my_x=x+lengthdir_x(12,my_angle)
my_y=y+6+lengthdir_y(12,my_angle)
if sprite_index=sprPlayerCrouch {my_y+=3 splitt=0.5} else splitt=1
if global.shotgun=1
{
repeat (5)
{
my_id=instance_create(my_x,my_y,objProjectile)
my_id.direction=my_angle-(global.accuracy*0.5-random(global.accuracy))*splitt-5+random(10)
my_id.speed=global.shotspeed-1+random(2)
my_id.image_index=global.projectile
my_id.energie=global.gpower*0.2
if my_angle=90 {my_id.image_xscale=1 my_id.image_angle=90} else my_id.image_xscale=lengthdir_x(1,my_angle)
}
if global.projectile=0 sound_play(shoot1)
if global.projectile=1 sound_play(shoot2)
if global.projectile=2 sound_play(shoot3)
if global.projectile=3 sound_play(shoot1)
if global.projectile=4 sound_play(rlauncher)
if global.projectile=5 sound_play(glauncher)
}
else
{
my_id=instance_create(my_x,my_y,objProjectile)
my_id.direction=my_angle-(global.accuracy*0.5-random(global.accuracy))*splitt
my_id.speed=global.shotspeed-0.2+random(0.4)
my_id.image_index=global.projectile
my_id.energie=global.gpower
if my_angle=90 {my_id.image_xscale=1 my_id.image_angle=90} else my_id.image_xscale=lengthdir_x(1,my_angle)
if global.projectile=0 sound_play(shoot1)
if global.projectile=1 sound_play(shoot2)
if global.projectile=2 sound_play(shoot3)
if global.projectile=3 sound_play(shoot1)
if global.projectile=4 sound_play(rlauncher)
if global.projectile=5 sound_play(glauncher)
}
