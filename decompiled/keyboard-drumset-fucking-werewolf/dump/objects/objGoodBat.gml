// object objGoodBat (index 62)
// sprite: sprGoodBat
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=-3
alarm[0]=160
image_xscale=1.5
image_yscale=1.5
image_speed=0.25
carrying=1
index=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
carrying=0
objPlayer.x=x
objPlayer.y=y+59*image_yscale
objPlayer.vspeed=-10
gravity=0.2
gravity_direction=90
image_speed+=0.15
global.respawn=0
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
x+=2
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
x-=2
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y<-48 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
if carrying=1 draw_sprite_ext(sprEskimoFly,index,x,y+59*image_yscale,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
index+=0.15
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if alarm[0]<=80 and carrying=1 alarm[0]=1
// --- end code ---
