dir = argument0

if image_angle-dir > 180 then dir = 360 + dir
if dir-image_angle > 180 then dir = dir - 360

if image_angle > dir then image_angle -= argument1
if image_angle< dir image_angle += argument1
