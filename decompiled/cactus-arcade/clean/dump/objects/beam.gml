// object beam (index 26)
// sprite: glow_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=10
image_yscale=0.05
image_alpha=0
start=0
sound=0
imsquid=0
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=67) =====
// --- code action ---
if other.object_index=player1
{
if sound=1 and other.start=0 and other.speed=0
{
with other instance_destroy()
}
}
else
{
if sound=1 and other.start=0 and other.image_index<8
{
with other instance_destroy()
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if instance_exists(target) and imsquid=0
{
x=target.x
y=target.y
}
else
{
if imsquid=0 start=1
}
if start=0
{
if image_alpha<1 image_alpha+=0.015 else
{
if sound=0 {sound=1 if imsquid=0 sound_player.plaser=1}
if imsquid=0
{
if image_yscale<0.5 image_yscale+=0.015 else {start=1}
}
else
{
if image_yscale<0.2 image_yscale+=0.005 else {start=1}
}
}
}

if start=1
{
if image_alpha>0 
{
if imsquid=0 
{
image_alpha-=0.05 
image_yscale=image_alpha
}
else
{
image_alpha-=0.05 
image_yscale=image_alpha*0.2
}
} else instance_destroy()
}
draw_set_blend_mode(bm_add)
draw_my_sprite()
draw_set_blend_mode(bm_normal)
// --- end code ---
