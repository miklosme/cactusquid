// object objClimbingTree (index 72)
// sprite: sprClimb
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
size=round(3024+random(5000))
my_y=32
image_xscale=6
image_yscale=8
image_speed=0
background_color=make_color_hsv(10,100,120)
last_index=0
sound_loop(sndClimbingTreeBg)
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if my_y>0 {with objCloud y+=0.1 my_y-=8} else {
global.text="CLIMBING TREES#IS FUN!"
global.text="DE ÄR KUL Å#KLÄTTRA I TRÄD!"
global.my_room=rmForrest1
room_goto(rmMessage)
}
image_index+=0.25
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if my_y<size {with objCloud y+=0.1 my_y+=8} else {
global.subtext="I GOT TO#THE TOP!"
global.text="JA KOM ÄNDA#TILL TOPPEN!"
global.my_room=rmForrest1
room_goto(rmMessage)
}
image_index+=0.25
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
sound_stop(sndClimbingTreeBg)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if round(image_index)=1 and last_index=0 sound_play(sndStep)
if round(image_index)=3 and last_index=2 sound_play(sndBearStep)
if round(image_index)=1 and last_index=2 sound_play(sndStep)
if round(image_index)=3 and last_index=0 sound_play(sndBearStep)
add_y=my_y
while add_y>room_height*0.2 add_y-=room_height*0.2
i=0
repeat (6) {
draw_sprite_ext(sprClimbingTree,0,505,-(room_height*0.2)+add_y+i*(room_height*0.2),512/24,(room_height*0.2)*(1/16),0,c_dkgray,1)
i+=1
}
i=0
repeat (6) {
draw_sprite_ext(sprClimbingTree,0,512,-(room_height*0.2)+add_y+i*(room_height*0.2),512/24,(room_height*0.2)*(1/16),0,c_gray,1)
i+=1
}
x-=image_xscale
y-=image_yscale
image_blend=c_black
draw_snap()
x+=image_xscale
y+=image_yscale
image_blend=c_white
draw_snap()
last_index=round(image_index)
// --- end code ---
