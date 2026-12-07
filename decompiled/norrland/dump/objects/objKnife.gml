// object objKnife (index 94)
// sprite: sprKnife
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(0,0,200)
image_xscale=7
image_yscale=6
start_x=x
done=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
room_goto(rmQuestions)
// --- end code ---

// ===== EVENT: collision with objCutHead (type=4, subtype=93) =====
// --- code action ---
if x>other.x {
sound_stop(sndCutHeadBg)
sound_play(sndCutHead)
alarm[0]=140
}
x=other.x
done=1
my_id=instance_create(objCutHead.x-96+random(192),0,objBloodDrop2)
my_id.vspeed=8
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if y<280 y+=4
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if y>200 y-=4
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if done=0 {
if x<start_x {
hspeed+=0.25
} else {
if x>start_x+1 {
x=start_x
hspeed=0
}
}
}
i=0
draw_set_color(make_color_hsv(40,100,100))
repeat (10) {
draw_rectangle(i*102.4,0,i*102.4+51.2,480,0)
i+=1
}
draw_set_color(background_color)
draw_rectangle(512-240,240-140,512+260,240+140,0)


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

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
hspeed-=2
// --- end code ---
