// timeline level1_tl (index 0)

// ===== moment 180 =====
// --- code action ---
//timeline_position=6000
//exit
instance_create(680,100,plane)
instance_create(940,200,plane)
instance_create(1200,300,plane)
instance_create(1460,200,plane)
// --- end code ---

// ===== moment 840 =====
// --- code action ---
instance_create(720,176,giant)
// --- end code ---

// ===== moment 860 =====
// --- code action ---
instance_create(680,300,plane)
instance_create(940,200,missileplane)
instance_create(1200,100,plane)
instance_create(1460,200,missileplane)
// --- end code ---

// ===== moment 960 =====
// --- code action ---
instance_create(-100,352,crawler)
instance_create(-250,352,crawler)
instance_create(-400,352,crawler)
// --- end code ---

// ===== moment 1670 =====
// --- code action ---
instance_create(780,176,beeboss)
// --- end code ---

// ===== moment 1800 =====
// --- code action ---
instance_create(-50,100,squid)
my_id=instance_create(-250,200,squid)
my_id.image_index=7
instance_create(-50,300,squid)
// --- end code ---

// ===== moment 2232 =====
// --- code action ---
instance_create(820,200,spinn)
instance_create(1020,250,spinn)
instance_create(1020,150,spinn)
instance_create(1520,250,spinn)
instance_create(1520,150,spinn)
instance_create(1320,200,spinn)
instance_create(-100,352,crawler)
instance_create(-250,352,mcrawler)
instance_create(-400,352,crawler)
// --- end code ---

// ===== moment 3000 =====
// --- code action ---
instance_create(700,48,beakboss)
// --- end code ---

// ===== moment 3050 =====
// --- code action ---
//timeline_position=0
instance_create(680,100,teacup)
instance_create(940,100,teacup)
instance_create(1200,100,teacup)

instance_create(700,320,longlegs)
instance_create(940,320,longlegs)

/*
limit1=480
limit2=300
limit3=120
my_x=680
repeat (8)
{
my_id=instance_create(my_x,200,headfloat)
my_id.hspeed=-4
my_id.limit1=limit1
my_id.limit2=limit2
my_id.limit3=limit3
my_id.myvspeed1=2
my_id.myvspeed2=0
my_id.myvspeed3=-2
limit1+=8
limit2+=8
limit3+=8
my_x+=64
}
// --- end code ---

// ===== moment 3820 =====
// --- code action ---
if global.difficulty=1 {timeline_position=6930 exit}
instance_create(780,184,twobears)
// --- end code ---

// ===== moment 3910 =====
// --- code action ---
instance_create(660,100,spinn)
instance_create(900,160,spinn)
instance_create(1140,100,spinn)
instance_create(900,300,lowblow)
instance_create(1880,100,plane)
instance_create(1880,300,plane)
instance_create(2000,200,teacup)
// --- end code ---

// ===== moment 5000 =====
// --- code action ---
instance_create(820,184,neckboss)
// --- end code ---

// ===== moment 5200 =====
// --- code action ---
my_x=160
repeat (6)
{
my_id=instance_create(-60,420,runner)
my_id.my_x=my_x
my_x+=80
}
instance_create(800,100,headfloat)
instance_create(1000,320,headfloat)
instance_create(1200,200,headfloat)
instance_create(1400,160,headfloat)
instance_create(1600,260,headfloat)
instance_create(1800,64,headfloat)
instance_create(2000,240,headfloat)
instance_create(2200,120,headfloat)
instance_create(2400,300,headfloat)
instance_create(2600,160,headfloat)
instance_create(2800,80,headfloat)
instance_create(3000,210,headfloat)
instance_create(3200,140,headfloat)

instance_create(900,200,headfloat)
instance_create(1100,80,headfloat)
instance_create(1300,120,headfloat)
instance_create(1500,360,headfloat)
instance_create(1700,240,headfloat)
instance_create(1900,120,headfloat)
instance_create(2100,100,headfloat)
instance_create(2300,320,headfloat)
instance_create(2500,100,headfloat)
instance_create(2700,240,headfloat)
instance_create(2900,160,headfloat)
instance_create(3100,100,headfloat)
instance_create(3300,320,headfloat)
// --- end code ---

// ===== moment 5800 =====
// --- code action ---
instance_create(640,16,hoverhead)
// --- end code ---

// ===== moment 6000 =====
// --- code action ---
instance_create(680,100,plane)
instance_create(940,200,teacup)
instance_create(1200,300,plane)
instance_create(1460,200,teacup)

my_x=690
random_set_seed(2)
repeat (10)
{
my_id=instance_create(my_x,380,jetpack)
my_id.my_x=320+random(200)
my_x+=250
}
randomize()
// --- end code ---

// ===== moment 6940 =====
// --- code action ---
instance_create(740,280,eggboss_center)
// --- end code ---
