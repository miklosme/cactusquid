// object objFlex (index 15)
// sprite: sprForm01
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
headindex=0
my_x=0
my_y=0
alarm[0]=90

presses=0
dir=0
image_speed=0.15

x+=32
shake=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if headindex<2 headindex+=1 else headindex=0
alarm[0]=90
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if presses>=30 and sprite_index=sprForm01 {
sprite_index=sprChange01
image_index=0
image_speed=0
}

if presses>=60 and sprite_index=sprForm02 {
sprite_index=sprChange02
image_index=0
image_speed=0
}

if presses>=90 and sprite_index=sprForm03 {
sprite_index=sprChange03
shake=30
image_index=0
image_speed=0
repeat (32) {
my_id=instance_create(x-128+random(256),y-240+random(480),objSmoke)
my_id.direction=point_direction(x-16,y,my_id.x,my_id.y)
my_id.image_angle=my_id.direction
my_id.speed=8+random(10)
my_id.image_blend=merge_color(c_red,c_maroon,random(0.3))
my_id.image_xscale=3+random(2)
my_id.image_yscale=3+random(1)
}
}

if sprite_index=sprChange01 or sprite_index=sprChange02 or sprite_index=sprChange03 {
image_speed=0
objSun.on=2
if sprite_index!=sprChange03 {
shake=5
}
if sprite_index=sprChange01 {if image_index<11 image_index+=0.12 else sprite_index=sprForm02}
if sprite_index=sprChange02 {if image_index<13 image_index+=0.12 else sprite_index=sprForm03}
if sprite_index=sprChange03 {if image_index<3 image_index+=0.08}
} else image_speed=0.15

if shake>0 {
my_x=shake-random(shake*2)
my_y=shake-random(shake*2)
shake-=1
}

y=room_height/2+lengthdir_y(16,dir)
dir+=3
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if round(random(5))=2 image_angle+=-2+random(4)
if image_angle>10 image_angle=10
if image_angle<-10 image_angle=-10
draw_sprite_ext(sprite_index,image_index,x+my_x,y+my_y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
my_x+=0.3-random(0.6)
my_y+=0.3-random(0.6)
if round(random(30))=2 my_x=0
if round(random(30))=2 my_y=0
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if objSun.on=0 {presses+=1
shake=6
}
// --- end code ---

// ===== EVENT: keypress X (type=9, subtype=88) =====
// --- code action ---
if objSun.on=0 {presses+=1
shake=6
}
// --- end code ---
