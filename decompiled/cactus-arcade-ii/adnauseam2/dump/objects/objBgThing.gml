// object objBgThing (index 16)
// sprite: sprBgThing
// mask: -1
// parent: -100
// solid=0 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=5+random(7)
image_angle=random(360)
if round(random(1)) sprite_index=sprBgThing2
image_speed=0.1+random(0.1)
image_blend=merge_color(background_color,c_white,random(0.1))
angle_speed=-2+random(4)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle+=angle_speed
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y>480 
{
angle_speed=-2+random(4)
y=-100
x=random(640)
vspeed=5+random(7)
image_angle=random(360)
image_speed=0.1+random(0.1)
if round(random(1)) sprite_index=sprBgThing2 else sprite_index=sprBgThing
if objGameplay.level<21 or objGameplay.level>40 image_blend=merge_color(background_color,c_white,random(0.3)) else image_blend=merge_color(background_color,c_black,random(0.1))
}
// --- end code ---
