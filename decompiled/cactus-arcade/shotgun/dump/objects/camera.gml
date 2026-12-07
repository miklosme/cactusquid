// object camera (index 21)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=100 persistent=1

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(player)
{
if !keyboard_check(vk_down) and player.sprite_index=sprPlayerHang check=200 else check=0
dir=point_direction(view_xview[0]+320,view_yview[0]+280,player.x,player.y+keyboard_check(vk_down)*200+check)
dist=point_distance(view_xview[0]+320,view_yview[0]+280,player.x,player.y+keyboard_check(vk_down)*200+check)
}
else
{
dist=0
}

if dist>6
{
view_xview[0]+=lengthdir_x(dist*0.075,dir)
view_yview[0]+=lengthdir_y(dist*0.075,dir)
}
else
{
if instance_exists(player)
{
if player.sprite_index=sprPlayerGlide {view_xview[0]=player.x-320 view_yview[0]=player.y+keyboard_check(vk_down)*200+check-280}
}
}

view_xview[0]=round(view_xview[0]*0.5)*2
view_yview[0]=round(view_yview[0]*0.25)*4
if view_xview[0]<0 view_xview[0]=0
if view_xview[0]+640>room_width view_xview[0]=room_width-640
if view_yview[0]<0 view_yview[0]=0
if view_yview[0]+480>room_height view_yview[0]=room_height-480
// --- end code ---
