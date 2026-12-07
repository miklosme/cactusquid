// object objFallingEskimo (index 88)
// sprite: sprFallingEskimo
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=1/3
image_xscale=2
image_yscale=2
background_blend[0]=merge_color(background_color,c_white,0.15)
background_blend[1]=merge_color(background_color,c_white,0.3)
y=-sprite_height
vspeed=23
friction=0.45
alpha=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(110))=2 instance_create(random(room_width),room_height+8,objEnergyCube)
if round(random(4))=2 instance_create(random(room_width),room_height+8,objSpeedStripe)
if round(random(4))=2 {
my_id=instance_create(x-48+random(96),y+sprite_height*image_yscale*0.2,objSpeedStripe)
my_id.image_xscale*=0.33
my_id.image_yscale*=0.33
my_id.vspeed*=0.6
}
if vspeed<=0 {
if y>0 y-=1.25
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if y<room_height y+=5
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if x<room_width x+=8
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if y>0 y-=5
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if x>0 x-=8
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_my_sprite()
if alpha>0 {
draw_set_color(c_white)
draw_set_alpha(alpha)
draw_rectangle(0,0,room_width,room_height,0)
alpha-=0.05
draw_set_alpha(1)
}
// --- end code ---
