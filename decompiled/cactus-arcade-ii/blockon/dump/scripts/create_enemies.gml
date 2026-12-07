random_set_seed(global.level+1)
repeat (round(random(3+global.level*10)))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
i=0
while ((!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16-1) or start_y*16=objGoal.y+16 or point_distance(start_x*16,start_y*16,objDormantPlayer.x,objDormantPlayer.y)<100) and i<600
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
i+=1
}
if i<600 my_id=instance_create(start_x*16+8,start_y*16,objSpike)
}

repeat (round(random(3+global.level)))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
i=0
while ((!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1) or start_y*16=objGoal.y+16 or point_distance(start_x*16,start_y*16,objDormantPlayer.x,objDormantPlayer.y)<100) and i<300
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
i+=1
}
if i<300 my_id=instance_create(start_x*16+8,start_y*16,objEnemy)
}

repeat (round(random(3+global.level)))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
i=0
while ((!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1) or start_y*16=objGoal.y+16 or point_distance(start_x*16,start_y*16,objDormantPlayer.x,objDormantPlayer.y)<100) and i<300
{
i+=1
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
if i<300 my_id=instance_create(start_x*16,start_y*16,objSpikes)
}

repeat (round(random(3+global.level)))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
i=0
while ((!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1) or start_y*16=objGoal.y+16 or point_distance(start_x*16,start_y*16,objDormantPlayer.x,objDormantPlayer.y)<100) and i<300
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
i+=1
}
if i<300 my_id=instance_create(start_x*16,start_y*16,objLaser)
}
