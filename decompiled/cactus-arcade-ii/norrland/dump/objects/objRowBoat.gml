// object objRowBoat (index 105)
// sprite: sprBoat
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
image_blend=make_color_hsv(0,0,100)
index=0
indexspeed=0
over=0
background_color=make_color_hsv(0,150,60)
sound_loop(sndRowBg)
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
sound_stop(sndRowBg)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if over=0 {
if indexspeed>0 indexspeed-=0.012
if indexspeed>0 {
if index<9 index+=indexspeed
if index>9 index=0
}
} else {
global.my_room=rmForrest1
global.text="DET ÄR JOBBIGT#ATT RO!"
global.subtext="ROWING IS TOUGH!"
room_goto(rmMessage)
}

x+=indexspeed*10
if x>room_width over=1



color=image_blend
sprite_index=sprRow
image_xscale*=0.5
image_yscale*=0.5
image_blend=c_black
image_index=index
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=color
draw_snap()
image_xscale*=2
image_yscale*=2

sprite_index=sprBoat
color=image_blend
image_blend=c_black
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=color
draw_snap()

sprite_index=sprOar
image_blend=c_black
image_index=index
image_xscale*=0.5
image_yscale*=0.5
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=color
draw_snap()
image_xscale*=2
image_yscale*=2
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
indexspeed+=0.125
// --- end code ---
