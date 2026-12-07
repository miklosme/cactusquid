// object bunny (index 21)
// sprite: bunnyspr
// mask: sprite4
// parent: dangerous
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_xscale=2
image_yscale=2
global.spoken=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_free(x,y+1) {image_index=1 gravity=0.4 if vspeed>0 image_index=2} else {gravity=0 image_index=0}
if vspeed>8 vspeed=8
if instance_exists(player) and global.spoken=0
{

if point_distance(x,y,player.x,player.y)<150
{
global.spoken=1 my_id=instance_create(x,y,messager) my_id.message[0]="BUNNIES: Halt, intruder! We cannot let anyone pass without#carrots... We must have your carrots!" if instance_exists(P2) my_id.message[1]="TOM: But I have no carrots! I don't even know what a carrot is!#Please, just let me pass..." else my_id.message[1]="Mitch: Carrots?! Get out of my way, or you'll regret it!" my_id.message[2]="Bunnies: Sorry! You need carrots to pass!#Nothing we can do about it!" if instance_exists(P2) my_id.message[3]="Tom: Then please tell me where to find these carrots!" else my_id.message[3]="Mitch: I'm warning you... This is your last chance!#Get out of the way or things will get nasty!" if instance_exists(P2) my_id.message[4]="Bunnies: Sorry! There are no carrots. You will never pass..." else my_id.message[4]="Bunnies: Sorry! We can't let you pass without carrots..." if instance_exists(P2) my_id.message[5]="Tom: Damn it..." else my_id.message[5]="Mitch: You brought this on yourselves." my_id.messages=5
}
}
if instance_exists(player) { if player.x>x image_xscale=-2 else image_xscale=2}
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=3) =====
// --- code action ---
move_contact_solid(direction,speed*2)
vspeed=0
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if instance_exists(player)
{
if !place_free(x,y+1) and player.active=1 vspeed=-7
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
