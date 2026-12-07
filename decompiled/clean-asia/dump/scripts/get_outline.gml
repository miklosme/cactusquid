image_index=0
visible=1
if place_meeting(x+1,y,piece) image_index=1
if place_meeting(x,y-1,piece) image_index=2
if place_meeting(x-1,y,piece) image_index=3
if place_meeting(x,y+1,piece) image_index=4
if place_meeting(x+1,y,piece) and place_meeting(x,y-1,piece) image_index=5
if place_meeting(x,y-1,piece) and place_meeting(x-1,y,piece) image_index=6
if place_meeting(x-1,y,piece) and place_meeting(x,y+1,piece) image_index=7
if place_meeting(x,y+1,piece) and place_meeting(x+1,y,piece) image_index=8
if place_meeting(x+1,y,piece) and place_meeting(x-1,y,piece) image_index=9
if place_meeting(x,y+1,piece) and place_meeting(x,y-1,piece) image_index=10
if place_meeting(x,y+1,piece) and place_meeting(x,y-1,piece) and place_meeting(x-1,y,piece) image_index=11
if place_meeting(x-1,y,piece) and place_meeting(x,y+1,piece) and place_meeting(x+1,y,piece) image_index=12
if place_meeting(x+1,y,piece) and place_meeting(x,y-1,piece) and place_meeting(x,y+1,piece) image_index=13
if place_meeting(x+1,y,piece) and place_meeting(x,y-1,piece) and place_meeting(x-1,y,piece) image_index=14
if place_meeting(x,y+1,piece) and place_meeting(x,y-1,piece) and place_meeting(x-1,y,piece) and place_meeting(x+1,y,piece) image_index=15


