// object objMosquitos (index 57)
// sprite: sprMosquito
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
i=0
repeat (20) {
my_x[i]=random(1024)
my_y[i]=random(480)
my_dir[i]=random(360)
dir_add[i]=-4+random(8)
i+=1
}
image_blend=make_color_hsv(100,50,50)
image_xscale=6
image_yscale=6
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
sound_stop(sndWind)
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
sound_loop(sndWind)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
i=0
repeat 20 {
x=view_xview[0]+my_x[i]
y=view_yview[0]+my_y[i]
my_x[i]+=lengthdir_x(4,my_dir[i])
my_y[i]+=lengthdir_y(4,my_dir[i])
my_dir[i]+=dir_add[i]
if round(random(40))=2 dir_add[i]=-4+random(8)
if my_x[i]<0 my_x[i]+=1024
if my_y[i]<0 my_y[i]+=480
if my_x[i]>1024 my_x[i]-=1024
if my_y[i]>480 my_y[i]-=480
i+=1
draw_snap()
}
// --- end code ---
