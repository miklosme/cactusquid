// object objDrummer (index 17)
// sprite: sprDrummerSnap
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=10
image_yscale=12
image_speed=0.15
wait=0
image_blend=make_color_hsv(220,100,155)
shake=0
snaps=3
done=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(image_index)=3 {
if wait=0 {
if sprite_index=sprDrummer {
shake=10 
sound_play(sndDrum) 
if done=0 with objDancers alarm[0]=15
done=0
} else sound_play(sndSnap)
}
wait=1
} else wait=0
if shake>0 {
shake-=1
objSurfacer.my_x1=-shake+random(shake*2)
objSurfacer.my_x2=-shake+random(shake*2)
objSurfacer.my_y1=-shake+random(shake*2)
objSurfacer.my_y2=-shake+random(shake*2)
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if snaps>0 {
snaps-=1
} else {
sprite_index=sprDrummer
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_maroon)
draw_rectangle(-100,120,room_width+100,360,0)
x-=image_xscale
image_blend=c_green
draw_snap()
draw_set_blend_mode(bm_add)
x+=image_xscale
image_blend=c_red
draw_snap()
draw_set_blend_mode(bm_normal)
// --- end code ---
