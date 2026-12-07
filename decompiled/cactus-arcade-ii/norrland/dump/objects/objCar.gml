// object objCar (index 11)
// sprite: sprCar
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=3
alarm[0]=100
image_blend=make_color_hsv(random(255),100,190)
my_speed=7
sound_loop(sndCar)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
instance_create(room_width+64,y,objHouse)

instance_create(room_width+256,y,objHouse)

instance_create(room_width+768,y,objHouse)
// --- end code ---

// ===== EVENT: collision with objPickUp (type=4, subtype=12) =====
// --- code action ---
with other instance_destroy()
my_speed+=1
sound_play(sndClick)
// --- end code ---

// ===== EVENT: collision with objHouse (type=4, subtype=10) =====
// --- code action ---
instance_destroy()
my_id=instance_create(x,y,objBurningChicken)
my_id.image_xscale*=2
my_id.image_yscale*=2
my_id.hspeed=-10
sound_play(sndExplosion)
sound_stop(sndCar)
sound_play(sndShoot)
sound_play(sndDrum)
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if y<room_height-64 y+=4
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if y>64 y-=4
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
depth=1000-y
if round(random(100))=2 and !instance_exists(objPickUp) instance_create(room_width,random(room_height),objPickUp)
with objHouse {
hspeed=-objCar.my_speed
}
with objPickUp {
hspeed=-objCar.my_speed
}
y-=image_yscale
x+=image_xscale
color=image_blend
image_blend=merge_color(color,c_black,0.5)
draw_snap()

y+=image_yscale
x-=image_xscale
image_blend=color
draw_snap()
// --- end code ---
