// object clock (index 13)
// sprite: sprite21
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_angle=1*(360/24)
x=200
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle=90-my_angle
background_check.my_time=my_angle*(24/360)
y=193-title.y
image_blend=global.mixcolor
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if title.speed>0 exit
my_angle+=2
if my_angle>=360 my_angle-=360
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if title.speed>0 exit
my_angle-=2
if my_angle<0 my_angle+=360
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(clockspr,image_index,x,y,image_xscale,image_yscale,0,image_blend,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
