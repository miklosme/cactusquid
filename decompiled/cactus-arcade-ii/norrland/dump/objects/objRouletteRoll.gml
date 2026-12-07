// object objRouletteRoll (index 14)
// sprite: sprGun
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
index=0
image_xscale=20
image_yscale=20
image_blend=c_teal
my_y=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if keyboard_check(ord('Z')) {
index+=0.4
if round(random(3))=2 {
x=512-16+random(32)
y=240-16+random(32)
}
background_color=choose(c_purple,c_fuchsia)
color=c_white
my_y+=48
} else {
background_color=c_maroon
color=c_orange
}
image_index=index
i=0 repeat global.odds {
draw_sprite_ext(sprBullets,index+i*2,x,y,image_xscale,image_yscale,image_angle,c_yellow,1)
i+=1
}
draw_sprite_ext(sprGun,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,1)
draw_sprite_ext(sprHand,0,x,y+my_y,image_xscale,image_yscale,0,color,1)
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
sound_loop(sndRoll)
// --- end code ---

// ===== EVENT: keyrelease Z (type=10, subtype=90) =====
// --- code action ---
sound_stop(sndRoll)
sound_play(sndCloseGun)
instance_destroy()
instance_create(512,240,objRoulette)
// --- end code ---
