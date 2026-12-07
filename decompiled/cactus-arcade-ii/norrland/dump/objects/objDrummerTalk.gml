// object objDrummerTalk (index 23)
// sprite: sprDrummerTalk
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
image_xscale=10
image_yscale=12
image_blend=make_color_hsv(220,100,155)
alarm[0]=100
sound_play(sndAngry)
image_xscale=room_width/64
image_yscale=room_height/32
global.tries-=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if global.tries>0 {
room_goto(rmDance)
} else {
global.my_room=rmForrest1
global.text="TILLBAKS TILL#VERKLIGHETEN!"
global.subtext="BACK TO REALITY!"
room_goto(rmMessage)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_navy)
draw_rectangle(-100,120,room_width+100,360,0)
x-=image_xscale
image_blend=c_green
draw_snap()
draw_set_blend_mode(bm_add)
x+=image_xscale
image_blend=c_red
draw_snap()
draw_set_blend_mode(bm_normal)
draw_set_font(font1)
draw_set_color(c_gray) 
if global.tries>0 draw_text(48,180,"DANCE TO#MY DRUM!") else draw_text(48,180,"YOU CAN'T#DANCE!")
// --- end code ---
