if sprite_index=sprNorthmanShoot my_id=instance_create(x,y-4*image_yscale,objBullet) else my_id=instance_create(x,y+1*image_yscale,objBullet)
with my_id {
i=0
while i<40 and !place_meeting(x,y,objEnemy) and place_free(x,y){
x+=objPlayer.image_xscale*8
i+=1
}
if i<40 {
if !place_free(x,y) move_outside_solid(90+sign(objPlayer.image_xscale)*90,32) else x+=objPlayer.image_xscale*3
mask_index=sprBulletMask
} else {
instance_destroy()
}
}
image_index=0
image_speed=0.25
