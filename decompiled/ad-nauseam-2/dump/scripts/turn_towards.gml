dir = argument0

if image_angle-dir>180 dir = 360 + dir
if dir-image_angle>180 dir = dir - 360

if image_angle>dir my_angle -= argument1
if image_angle<dir my_angle += argument1
