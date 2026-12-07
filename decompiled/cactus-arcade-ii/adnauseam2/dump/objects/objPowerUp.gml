// object objPowerUp (index 39)
// sprite: sprPowerUp
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.9+random(0.2)
image_yscale=image_xscale
gravity=0.1
image_angle=random(360)
image_blend=merge_color(c_lime,c_white,0.4)
image_speed=0.15+random(0.1)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed>4 speed=4
if x<320 image_angle+=2 else image_angle-=2
image_blend=merge_color(c_lime,c_white,0.4+random(0.2))
// --- end code ---

// ===== EVENT: collision with objPlayer (type=4, subtype=33) =====
// --- code action ---
if global.add<3 global.add+=1 else
{
global.restart=1
global.add=0
with other
{
if object_index=objPlayer1
{
instance_create(x,y,objPlayer2)
instance_destroy()
}
if object_index=objPlayer2
{
instance_create(x,y,objPlayer3)
instance_destroy()
}
if object_index=objPlayer3
{
instance_create(x,y,objPlayer4)
instance_destroy()
}
}
}
instance_destroy()
instance_create(x,y,objExplosion)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if objGameplay.level>20
{
draw_sprite_ext(sprite_index,image_index,x+1,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x-1,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y+1,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y-1,image_xscale,image_yscale,image_angle,c_black,image_alpha)
}
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
