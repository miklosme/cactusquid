// object object29 (index 29)
// sprite: sprWerewolf
// mask: sprWerewolfMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
image_speed=0.25
hurt=0
alarm[0]=500
bgblink=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
background_hspeed[0]-=1
background_hspeed[1]-=1
background_hspeed[2]-=3
with objRunner image_speed+=0.15
bgblink=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if bgblink=1 {
background_color=make_color_hsv(30,random(255),255)
objAtmosphere.color1=background_color
}
depth=100-(y+100)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprWerewolfShadow,0,x,y,image_xscale,image_yscale,image_angle,image_blend,0.5)
if hurt>0 {
hurt-=1
draw_sprite_ext(sprite_index,image_index,x-2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y-2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y+2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x+2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)


d3d_set_fog(1,merge_color(c_orange,c_white,random(1)),0,0)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
d3d_set_fog(0,0,0,0)
}
else draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if y<384 y+=64
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if y>280 y-=64
// --- end code ---
