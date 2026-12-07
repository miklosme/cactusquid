dir = argument0

if direction-dir > 180 then dir = 360 + dir
if dir-direction > 180 then dir = dir - 360

if direction > dir+argument1 then direction -= argument1
if direction < dir-argument1 direction += argument1
