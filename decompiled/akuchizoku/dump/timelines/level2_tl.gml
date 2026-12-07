// timeline level2_tl (index 1)

// ===== moment 300 =====
// --- code action ---
//timeline_position=4800
//exit
my_id=instance_create(480,-80,gothrough_nothing)
my_id.vspeed=4

my_id=instance_create(480,560,gothrough_nothing)
my_id.vspeed=-4
// --- end code ---

// ===== moment 360 =====
// --- code action ---
my_id=instance_create(520,-80,gothrough_nothing)
my_id.vspeed=5

my_id=instance_create(520,560,gothrough_nothing)
my_id.vspeed=-5
// --- end code ---

// ===== moment 420 =====
// --- code action ---
my_id=instance_create(600,-80,gothrough_nothing)
my_id.vspeed=6

my_id=instance_create(600,560,gothrough_nothing)
my_id.vspeed=-6
// --- end code ---

// ===== moment 520 =====
// --- code action ---
my_id=instance_create(690,200,frontback_grow)
my_id.vspeed=-1
my_id=instance_create(690,280,frontback_grow)
my_id.vspeed=1
// --- end code ---

// ===== moment 560 =====
// --- code action ---
my_id=instance_create(690,160,frontback_grow)
my_id.vspeed=-1
my_id=instance_create(690,320,frontback_grow)
my_id.vspeed=1
// --- end code ---

// ===== moment 600 =====
// --- code action ---
my_id=instance_create(690,80,frontback_grow)
my_id.vspeed=+2
my_id=instance_create(690,400,frontback_grow)
my_id.vspeed=-2
// --- end code ---

// ===== moment 800 =====
// --- code action ---
if instance_exists(enemy) {timeline_position-=2 exit}
my_id=instance_create(690,200,lvl2_enemy1)
my_id.hspeed=-4
// --- end code ---

// ===== moment 900 =====
// --- code action ---
my_id=instance_create(690,240,frontback_burst)
// --- end code ---

// ===== moment 940 =====
// --- code action ---
my_id=instance_create(690,180,frontback_burst)
my_id=instance_create(690,300,frontback_burst)
// --- end code ---

// ===== moment 960 =====
// --- code action ---
my_id=instance_create(480,-80,gothrough_nothing)
my_id.vspeed=4

my_id=instance_create(480,560,gothrough_nothing)
my_id.vspeed=-4
// --- end code ---

// ===== moment 1060 =====
// --- code action ---
my_id=instance_create(600,-80,gothrough_shotgun)
my_id.vspeed=6

my_id=instance_create(600,560,gothrough_shotgun)
my_id.vspeed=-6
// --- end code ---

// ===== moment 1120 =====
// --- code action ---
my_id=instance_create(690,120,gothrough_shotgun)
my_id.vspeed=2
my_id.shot=2
my_id.reload+=40

my_id=instance_create(690,360,gothrough_shotgun)
my_id.vspeed=-2
my_id.shot=2
my_id.reload+=40
// --- end code ---

// ===== moment 1180 =====
// --- code action ---
my_id=instance_create(690,200,gothrough_shotgun)
my_id.shot=1
my_id.reload+=80

my_id=instance_create(690,280,gothrough_shotgun)
my_id.shot=1
my_id.reload+=80
// --- end code ---

// ===== moment 1480 =====
// --- code action ---
if instance_exists(enemy) {timeline_position-=2 exit}
my_id=instance_create(760,200,lvl2_crab)
my_id.hspeed=-4
// --- end code ---

// ===== moment 1580 =====
// --- code action ---
my_id=instance_create(-80,240,backwards_grenade)
// --- end code ---

// ===== moment 1680 =====
// --- code action ---
my_id=instance_create(690,180,frontback_burst)
my_id=instance_create(690,300,frontback_burst)
// --- end code ---

// ===== moment 1760 =====
// --- code action ---
my_id=instance_create(690,160,hover_ring)
my_id=instance_create(690,320,hover_ring)
// --- end code ---

// ===== moment 1840 =====
// --- code action ---
my_id=instance_create(480,-80,gothrough_nothing)
my_id.vspeed=4

my_id=instance_create(480,560,gothrough_nothing)
my_id.vspeed=-4
// --- end code ---

// ===== moment 2040 =====
// --- code action ---
if instance_exists(enemy) {timeline_position-=2 exit}
my_id=instance_create(800,200,lvl2_barracuda)
my_id.hspeed=-4
// --- end code ---

// ===== moment 2160 =====
// --- code action ---
my_id=instance_create(-80,140,backwards_shotgun)
my_id=instance_create(-80,340,backwards_shotgun)
// --- end code ---

// ===== moment 2300 =====
// --- code action ---
my_id=instance_create(690,160,hover_grenade)
my_id=instance_create(690,320,hover_grenade)
// --- end code ---

// ===== moment 2440 =====
// --- code action ---
my_id=instance_create(690,100,hover_ring)
my_id=instance_create(690,380,hover_ring)
// --- end code ---

// ===== moment 2520 =====
// --- code action ---
my_id=instance_create(480,-80,slide_shotgun)
my_id.vspeed=4
my_id.gravity_direction=0
my_id.gravity=0.05

my_id=instance_create(480,560,slide_shotgun)
my_id.vspeed=-4
my_id.gravity_direction=0
my_id.gravity=0.05
// --- end code ---

// ===== moment 2580 =====
// --- code action ---
my_id=instance_create(540,-80,slide_shotgun)
my_id.vspeed=4
my_id.gravity_direction=0
my_id.gravity=0.05

my_id=instance_create(540,560,slide_shotgun)
my_id.vspeed=-4
my_id.gravity_direction=0
my_id.gravity=0.05
// --- end code ---

// ===== moment 2900 =====
// --- code action ---
if global.difficulty=1 {timeline_position=6199 exit}
if instance_exists(enemy) {timeline_position-=2 exit}
my_id=instance_create(800,200,lvl2_enemy3)
my_id.hspeed=-4
// --- end code ---

// ===== moment 3100 =====
// --- code action ---
my_id=instance_create(690,160,frontback_burst)
my_id.vspeed=-1
my_id=instance_create(690,320,frontback_burst)
my_id.vspeed=1
// --- end code ---

// ===== moment 3160 =====
// --- code action ---
my_id=instance_create(690,100,frontback_grow)
my_id.vspeed=1
my_id=instance_create(690,380,frontback_grow)
my_id.vspeed=-1
// --- end code ---

// ===== moment 3260 =====
// --- code action ---
my_id=instance_create(600,-80,gothrough_shotgunaim)
my_id.vspeed=3

my_id=instance_create(600,560,gothrough_shotgunaim)
my_id.vspeed=-3
// --- end code ---

// ===== moment 3320 =====
// --- code action ---
my_id=instance_create(690,160,hover_ring)
my_id=instance_create(690,320,hover_ring)
// --- end code ---

// ===== moment 3410 =====
// --- code action ---
my_id=instance_create(-80,140,backwards_shotgun)
my_id=instance_create(-80,340,backwards_shotgun)
// --- end code ---

// ===== moment 3500 =====
// --- code action ---
my_id=instance_create(-80,200,backwards_grenade)
my_id=instance_create(-80,280,backwards_grenade)
// --- end code ---

// ===== moment 3800 =====
// --- code action ---
if instance_exists(enemy) {timeline_position-=2 exit}
my_id=instance_create(760,200,lvl2_plane)
my_id.hspeed=-4
my_id.reload+=60
// --- end code ---

// ===== moment 4000 =====
// --- code action ---
my_id=instance_create(500,-80,gothrough_shotgunaim)
my_id.vspeed=3

my_id=instance_create(500,560,gothrough_shotgunaim)
my_id.vspeed=-3
// --- end code ---

// ===== moment 4060 =====
// --- code action ---
my_id=instance_create(540,-80,gothrough_shotgunaim)
my_id.vspeed=4

my_id=instance_create(540,560,gothrough_shotgunaim)
my_id.vspeed=-4
// --- end code ---

// ===== moment 4120 =====
// --- code action ---
my_id=instance_create(580,-80,gothrough_shotgunaim)
my_id.vspeed=5

my_id=instance_create(580,560,gothrough_shotgunaim)
my_id.vspeed=-5
// --- end code ---

// ===== moment 4200 =====
// --- code action ---
my_id=instance_create(690,100,slide_grow)
my_id.hspeed=-3
my_id.gravity=0.05
my_id.gravity_direction=270

my_id=instance_create(690,380,slide_grow)
my_id.hspeed=-3
my_id.gravity=0.05
my_id.gravity_direction=90
// --- end code ---

// ===== moment 4300 =====
// --- code action ---
my_id=instance_create(690,200,slide_grow)
my_id.hspeed=-3
my_id.gravity=0.05
my_id.gravity_direction=90

my_id=instance_create(690,280,slide_grow)
my_id.hspeed=-3
my_id.gravity=0.05
my_id.gravity_direction=270
// --- end code ---

// ===== moment 4380 =====
// --- code action ---
my_id=instance_create(690,180,frontback_burst)
my_id=instance_create(690,300,frontback_burst)
// --- end code ---

// ===== moment 4460 =====
// --- code action ---
my_id=instance_create(690,100,frontback_burst)
my_id=instance_create(690,380,frontback_burst)
// --- end code ---

// ===== moment 4760 =====
// --- code action ---
if instance_exists(enemy) {timeline_position-=2 exit}
my_id=instance_create(810,200,lvl2_enemy2)
my_id.hspeed=-4
my_id.reload+=60
// --- end code ---

// ===== moment 5000 =====
// --- code action ---
my_id=instance_create(480,-80,gothrough_nothing)
my_id.vspeed=4

my_id=instance_create(480,560,gothrough_nothing)
my_id.vspeed=-4
// --- end code ---

// ===== moment 5060 =====
// --- code action ---
my_id=instance_create(520,-80,gothrough_nothing)
my_id.vspeed=5

my_id=instance_create(520,560,gothrough_nothing)
my_id.vspeed=-5
// --- end code ---

// ===== moment 5120 =====
// --- code action ---
my_id=instance_create(600,-80,gothrough_nothing)
my_id.vspeed=6

my_id=instance_create(600,560,gothrough_nothing)
my_id.vspeed=-6
// --- end code ---

// ===== moment 5220 =====
// --- code action ---
my_id=instance_create(690,200,frontback_grow)
my_id.vspeed=-1
my_id=instance_create(690,280,frontback_grow)
my_id.vspeed=1
// --- end code ---

// ===== moment 5260 =====
// --- code action ---
my_id=instance_create(690,160,frontback_grow)
my_id.vspeed=-1
my_id=instance_create(690,320,frontback_grow)
my_id.vspeed=1
// --- end code ---

// ===== moment 5300 =====
// --- code action ---
my_id=instance_create(690,80,frontback_grow)
my_id.vspeed=+2
my_id=instance_create(690,400,frontback_grow)
my_id.vspeed=-2
// --- end code ---

// ===== moment 5400 =====
// --- code action ---
my_id=instance_create(690,240,frontback_burst)
// --- end code ---

// ===== moment 5440 =====
// --- code action ---
my_id=instance_create(690,180,frontback_burst)
my_id=instance_create(690,300,frontback_burst)
// --- end code ---

// ===== moment 5460 =====
// --- code action ---
my_id=instance_create(480,-80,gothrough_nothing)
my_id.vspeed=4

my_id=instance_create(480,560,gothrough_nothing)
my_id.vspeed=-4
// --- end code ---

// ===== moment 5560 =====
// --- code action ---
my_id=instance_create(600,-80,gothrough_shotgun)
my_id.vspeed=6

my_id=instance_create(600,560,gothrough_shotgun)
my_id.vspeed=-6
// --- end code ---

// ===== moment 5620 =====
// --- code action ---
my_id=instance_create(690,200,gothrough_shotgun)
my_id.shot=1
my_id.reload+=80

my_id=instance_create(690,280,gothrough_shotgun)
my_id.shot=1
my_id.reload+=80
// --- end code ---

// ===== moment 5680 =====
// --- code action ---
my_id=instance_create(690,200,gothrough_shotgun)
my_id.shot=1
my_id.reload+=80

my_id=instance_create(690,280,gothrough_shotgun)
my_id.shot=1
my_id.reload+=80
// --- end code ---

// ===== moment 5780 =====
// --- code action ---
my_id=instance_create(-80,240,backwards_grenade)
// --- end code ---

// ===== moment 5880 =====
// --- code action ---
my_id=instance_create(690,180,frontback_burst)
my_id=instance_create(690,300,frontback_burst)
// --- end code ---

// ===== moment 5960 =====
// --- code action ---
my_id=instance_create(690,160,hover_ring)
my_id=instance_create(690,320,hover_ring)
// --- end code ---

// ===== moment 6040 =====
// --- code action ---
my_id=instance_create(480,-80,gothrough_nothing)
my_id.vspeed=4

my_id=instance_create(480,560,gothrough_nothing)
my_id.vspeed=-4
// --- end code ---

// ===== moment 6200 =====
// --- code action ---
if instance_exists(enemy) {timeline_position-=2 exit}
my_id=instance_create(760,200,lvl2_squid)
my_id.hspeed=-4
// --- end code ---

// ===== moment 6600 =====
// --- code action ---
global.completed=1
instance_create(x,y,fade_out)
// --- end code ---
