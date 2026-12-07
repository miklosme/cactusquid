// object objDrinkBeer (index 90)
// sprite: sprDrinkBeer
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_xscale=12
image_yscale=12
background_color=make_color_hsv(0,100,120)

indexspeed=0
index=0
beer=400
over=0
sound_loop(sndDrinkBeerBg)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if over=0 {
if indexspeed>0 indexspeed-=0.012
if indexspeed>0 {
if index<7 index+=indexspeed
if index>7 index=2
if index>=2 {
if beer>0 beer-=indexspeed*3 else {sound_stop(sndDrinkBeerBg) sound_play(sndContinue) over=1}
}
}
image_index=index
} else {
x=512
y=240
if image_index>0.2 image_index-=0.2 else {
global.my_room=rmForrest1
global.text="GOTT MED ÖL!"
global.subtext="BEER'S GOOD!"
room_goto(rmMessage)
}
}
draw_set_color(make_color_hsv(40,100,120))
if over=1 background_color=make_color_hsv(70,100,160)
if over=0 draw_rectangle(64,40+(400-beer),room_width-64,room_height-40,0)


color=image_blend
image_blend=c_black
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=color
draw_snap()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
indexspeed+=0.13
// --- end code ---
