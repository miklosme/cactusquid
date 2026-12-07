// object objEnergyCube (index 89)
// sprite: sprParticle
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle=random(360)
image_xscale=3+random(1.5)
image_yscale=3+random(1.5)
image_blend=merge_color(c_white,c_lime,random(0.5))
my_id=instance_create(x-9+random(18),y-9+random(18),objParticle)
my_id.alarm[0]=10+random(20)
my_id.vspeed=-3-2-random(2.5)
my_id.image_xscale=0.2+random(0.75)
my_id.image_yscale=0.2+random(0.75)
my_id.image_angle=random(360)
my_id.image_blend=image_blend
my_id.direction+=-5+random(10)
y-=3
if y<=-8 instance_destroy()
// --- end code ---

// ===== EVENT: collision with objFallingEskimo (type=4, subtype=88) =====
// --- code action ---
instance_destroy()
other.powerup=20
global.pickups+=1
sound_play(sndPickUp)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x-2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y-2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y+2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x+2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)

draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
