// object boss6 (index 28)
// sprite: sprite19
// mask: -1
// parent: boss
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
start=0
image_xscale=8
image_yscale=8
image_speed=0
image_index=6
energie=300
direction=270
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if round(random(1))=0 direction+=45 else direction-=45
speed=16
if energie<1 
{
direction=270
speed=4
sprite_index=sprite20
image_speed=0.25
}
else 
{
alarm[0]=60
image_index=round(direction/45)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if start=0
{
if y<160 y+=4 else {alarm[0]=30 start=1}
}

if frac(image_index)=0 and image_speed>0
{
instance_create(x-(32*8)+random(64*8),y-(12*8)+random(24*8),explosion)
instance_create(x-(12*8)+random(24*8),y-(12*8)+random(24*8),explosion)
instance_create(x-(12*8)+random(24*8),y-(12*8)+random(24*8),smoke)
instance_create(x-(32*8)+random(64*8),y-(12*8)+random(24*8),smoke)
}

if image_index=15 instance_destroy()

if x>800 x-=960
if x<-160 x+=960
if y<-160 y+=800
if y>640 y-=800
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=1) =====
// --- code action ---
with other {instance_destroy() instance_create(x,y,explosion)}
energie-=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
