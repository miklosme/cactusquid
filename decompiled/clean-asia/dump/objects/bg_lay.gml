// object bg_lay (index 82)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=48
timeline_index=timeline0
image_blend=make_color_hsv(120,200,190)
my_dir=0
color1=image_blend
timeline_speed=0.35
on=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
start_x=49
repeat 5
{
if round(random(8))>2 instance_create(start_x,-48,bgconc)
if round(random(8))>2 instance_create(start_x+64,-48,bgsquare)
if round(random(8))>2 instance_create(start_x,-112,bgsquare)
if round(random(8))>2 instance_create(start_x-64,-112,bgconc)
start_x+=128
}
alarm[0]=64
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(player) timeline_speed=0.75 else timeline_speed=0
if round(random(3))=1 instance_create(random(640),-10,rain)
if on=1
{
image_blend=merge_color(color1,c_red,0.5-lengthdir_x(0.5,my_dir))
my_dir+=2
if my_dir=180 color1=make_color_hsv(0,255,80)
}
// --- end code ---
