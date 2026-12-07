if x<0 {global.roomx-=1 x+=room_width}
if x>room_width {global.roomx+=1 x-=room_width}
if y<0 {global.roomy-=1 y+=room_height}
if y>room_height {global.roomy+=1 y-=room_height}
execute_string("room=x"+string(global.roomx)+"y"+string(global.roomy))
