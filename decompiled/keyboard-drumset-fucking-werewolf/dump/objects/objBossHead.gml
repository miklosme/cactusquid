// object objBossHead (index 49)
// sprite: sprBosshead02
// mask: sprBossheadMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
dir=0
image_speed=0.125
image_xscale=3
image_yscale=3
hp=200
shake=0
wait=120
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if hp<=100 and sprite_index=sprBosshead02 sprite_index=sprUnicornCrying

if hp<=0 {
y+=2.4
if image_index<5 image_index+=0.2
shake=8
if sprite_index=sprUnicornCrying {sound_play(sndUnicornCry) image_index=0}
sprite_index=sprUnicornExplode
image_speed=0
if wait>0 wait-=1 else {
sound_play(sndExplosion)
repeat (12) {
my_id=instance_create(x-64+random(128),y-64+random(128),objSmoke)
my_id.direction=random(360)
my_id.image_angle=my_id.direction
my_id.speed=random(3)
my_id.image_blend=make_color_hsv(220,255,255-random(55))
my_id.image_xscale=4
my_id.image_yscale=4
my_id.image_speed=0.2
}

my_id=instance_create(x,y,objBossHeadPart)
my_id.direction=random(20)
my_id.speed=24+random(12)

my_id=instance_create(x,y,objBossHeadPart)
my_id.direction=60+random(20)
my_id.speed=24+random(12)
my_id.image_index=1

repeat (12) {
my_id=instance_create(x-64+random(128),y-64+random(128),objSmoke)
my_id.direction=random(360)
my_id.image_angle=my_id.direction
my_id.speed=random(3)
my_id.image_blend=make_color_hsv(220,255,255-random(55))
my_id.image_xscale=4
my_id.image_yscale=4
my_id.image_speed=0.2
}

my_id=instance_create(x,y,objBossHeadPart)
my_id.direction=110+random(20)
my_id.speed=24+random(12)
my_id.image_index=2

repeat (12) {
my_id=instance_create(x-64+random(128),y-64+random(128),objSmoke)
my_id.direction=random(360)
my_id.image_angle=my_id.direction
my_id.speed=4+random(3)
my_id.image_blend=make_color_hsv(220,255,255-random(55))
my_id.image_xscale=4
my_id.image_yscale=4
my_id.image_speed=0.2
}

my_id=instance_create(x,y,objBossHeadPart)
my_id.direction=210+random(20)
my_id.speed=3+random(2)
my_id.image_index=3


repeat (12) {
my_id=instance_create(x-64+random(128),y-64+random(128),objSmoke)
my_id.direction=random(360)
my_id.image_angle=my_id.direction
my_id.speed=4+random(3)
my_id.image_blend=make_color_hsv(220,255,255-random(55))
my_id.image_xscale=4
my_id.image_yscale=4
my_id.image_speed=0.2
}

instance_destroy()
}
}
// --- end code ---

// ===== EVENT: collision with objContraRocket (type=4, subtype=36) =====
// --- code action ---
with other {
repeat (8) {
my_id=instance_create(x,y,objSmoke)
my_id.direction=random(360)
my_id.image_angle=my_id.direction
my_id.speed=2+random(2)
my_id.image_blend=make_color_hsv(220,255,255-random(55))
my_id.image_xscale=1.5
my_id.image_yscale=1.5
my_id.image_speed=0.2
}
 instance_destroy()
}
hp-=6

shake=6
// --- end code ---

// ===== EVENT: collision with objContraBullet (type=4, subtype=35) =====
// --- code action ---
hp-=1.5
with other {
my_id=instance_create(x,y,objSmoke)
my_id.image_blend=make_color_hsv(220,255,255-random(55))
my_id.image_xscale=1.5+random(0.5)
my_id.image_yscale=1.5+random(0.5)
my_id.direction=random(360)
my_id.speed=random(2)
my_id.image_angle=direction-180-10+random(20)
instance_destroy()
}

shake=3
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x-shake+random(shake*2),y+lengthdir_x(12,dir)-shake+random(shake*2),image_xscale,image_yscale,image_angle,image_blend,image_alpha)
dir+=4
if shake>0 {
shake-=1
}
// --- end code ---
