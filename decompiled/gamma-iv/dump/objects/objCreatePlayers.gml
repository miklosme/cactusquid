// object objCreatePlayers (index 2)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-5 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
i=0
repeat (4) {
global.player[i]=instance_create(x,y,objPlayer)
global.player[i].direction=i*90
global.player[i].speed=2
i+=1
}
with objPickUp {
instance_create(room_width-x,y,objPickUp)
instance_create(x,room_height-y,objPickUp)
instance_create(room_height-x,room_height-y,objPickUp)
}

with objVertWall {
my_id=instance_create(room_width-x,y,objVertWall)
my_id.image_index=1
my_id=instance_create(x,room_height-y,objVertWall)
my_id=instance_create(room_height-x,room_height-y,objVertWall)
my_id.image_index=1
}

with objHorWall {
my_id=instance_create(room_width-x,y,objHorWall)
my_id=instance_create(x,room_height-y,objHorWall)
my_id.image_index=1
my_id=instance_create(room_height-x,room_height-y,objHorWall)
my_id.image_index=1
}

with objCannon {
instance_create(room_width-x,y,objCannon)
instance_create(x,room_height-y,objCannon)
instance_create(room_height-x,room_height-y,objCannon)
}

with objRadar {
instance_create(room_width-x,y,objRadar)
instance_create(x,room_height-y,objRadar)
instance_create(room_height-x,room_height-y,objRadar)
}

with objSlippery {
instance_create(room_width-x,y,objSlippery)
instance_create(x,room_height-y,objSlippery)
instance_create(room_height-x,room_height-y,objSlippery)
}

with objHorDoor {
instance_create(room_width-x,y,objHorDoor)
instance_create(x,room_height-y,objHorDoor)
instance_create(room_height-x,room_height-y,objHorDoor)
}

with objVertDoor {
instance_create(room_width-x,y,objVertDoor)
instance_create(x,room_height-y,objVertDoor)
instance_create(room_height-x,room_height-y,objVertDoor)
}

instance_destroy()
// --- end code ---
