// object boss (index 13)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
random_set_seed(gameplay.level)
parts=10+random(40)
max_x=30+random(200)
max_y=50+random(100)
y=-max_y
repeat (parts)
{
turn=-4+random(8)
reload=random(120)
my_x=random(max_x)
my_y=-max_y+random(max_y*2)
index=floor(random(5))
angle=-90+random(180)
if round(random(2))=1 turret=1 else turret=0
turretindex=floor(random(3))
my_id1=instance_create(320-my_x,-180+my_y,bosspart)
my_id1.image_index=index
my_id1.image_angle=270+angle
my_id1.turret=turret
my_id1.turretindex=turretindex
my_id1.draw=0
my_id1.reload=reload
my_id1.turn=turn
my_id=instance_create(320+my_x,-180+my_y,bosspart)
my_id.image_index=index
my_id.image_yscale=-1
my_id.image_angle=270-angle
my_id.turret=turret
my_id.turretindex=turretindex
my_id.draw=1
my_id.twin=my_id1
my_id1.twin=my_id
my_id.reload=reload
my_id.turn=-turn
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y<200 vspeed=2 else friction=0.1
if !instance_exists(bosspiece) {gameplay.level+=0.02 instance_destroy()}
// --- end code ---
