// object objCarGo (index 86)
// sprite: sprCarGo
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
image_xscale=10
image_yscale=5
image_blend=make_color_hsv(0,150,120)
y=240
image_index=1
sound_play(sndCarGo)
global.time=0
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
room_goto_next()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(make_color_hsv(160,100,80+random(30)))
draw_rectangle(0,0,room_width,240,0)
i=0
repeat (8) {
draw_sprite_ext(sprTrees,3,240-i*(32+i*8),248,3+i*0.25,4+i*0.5,0,c_black,1)
draw_sprite_ext(sprTrees,3,1024-240+i*(32+i*8),248,3+i*0.25,4+i*0.5,0,c_black,1)
i+=1
}
image_blend=make_color_hsv(0,150,90+random(60))
draw_snap()
// --- end code ---
