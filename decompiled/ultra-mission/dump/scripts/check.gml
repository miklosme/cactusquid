left=!place_meeting(x-1,y,object_index)
right=!place_meeting(x+1,y,object_index)
top=!place_meeting(x,y-1,object_index)
bottom=!place_meeting(x,y+1,object_index)
if left=1 and right=1 and top=1 and bottom=1 image_index=0
if left=1 and right=0 and top=1 and bottom=1 image_index=1
if left=1 and right=1 and top=0 and bottom=1 image_index=2
if left=0 and right=1 and top=1 and bottom=1 image_index=3
if left=1 and right=1 and top=1 and bottom=0 image_index=4
if left=1 and right=0 and top=0 and bottom=1 image_index=5
if left=0 and right=1 and top=0 and bottom=1 image_index=6
if left=0 and right=1 and top=1 and bottom=0 image_index=7
if left=1 and right=0 and top=1 and bottom=0 image_index=8
if left=0 and right=0 and top=1 and bottom=1 image_index=9
if left=1 and right=1 and top=0 and bottom=0 image_index=10
if left=0 and right=0 and top=0 and bottom=1 image_index=11
if left=0 and right=1 and top=0 and bottom=0 image_index=12
if left=0 and right=0 and top=1 and bottom=0 image_index=13
if left=1 and right=0 and top=0 and bottom=0 image_index=14
