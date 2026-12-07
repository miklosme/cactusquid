// object shirley (index 11)
// sprite: sprite10
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.1
image_xscale=2
image_yscale=2
on=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=0 exit
if instance_exists(player)
{
if player.x>x image_xscale=-2 else image_xscale=2
if point_distance(x,y,player.x,player.y)<170 
{
on=0 
my_id=instance_create(x,y,messager) 
if instance_exists(P2)
{
my_id.message[0]="GIRL: How did it go Tom? Where's Jimmy?#Don't tell me you didn't bring him!" 
my_id.message[1]="TOM: Oh, shirl... He killed himself..." 
my_id.message[2]="SHIRLEY: What are you saying? That can't be...#This is his dream, tom! He can't die!" 
my_id.message[3]="Tom: I know. This is bad, shirl. Really messed up!#We'll have to try to do this without him..." 
my_id.messages=3
}
else
{
my_id.message[0]="SHIRLEY: Mitch! Where's Tom?" 
my_id.message[1]="MITCH: I'm sorry, Shirl. He didn't make it..." 
my_id.message[2]="SHIRLEY: That can't be... He can't be..." 
my_id.message[3]="MITCH: I'm sorry, Shirley, it's all my fault!#I should've been there for him!" 
my_id.messages=3
}
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
