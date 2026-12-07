// object objRunner (index 18)
// sprite: sprrunner
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(random(255),155,200)
image_speed=0.35+random(0.05)
image_index=random(100)
image_xscale=2
image_yscale=2
depth=100-(y+48*image_yscale)
alarm[0]=random(500)
image_blend=make_color_hsv(0,0,255-(464-y)*0.5)
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
instance_destroy()
my_id=instance_create(x,y,objFalling)
my_id.depth=depth
my_id.image_blend=image_blend
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if image_speed>=0.4 and round(random(4))=2 {
my_id=instance_create(x,y-96*image_yscale,objCrate)
my_id.speed=6
my_id.direction=149
my_id.limit=floor((y-336)*(1/64))*64+364
with objRunner alarm[0]+=20
} 
if image_speed<0.4 {
if objWolf.crates=7 and round(random(10))=2 and global.showcd=0 my_id=instance_create(x,y-96*image_yscale,objCDRun) else my_id=instance_create(x,y-96*image_yscale,objCrate)
my_id.speed=6
my_id.direction=149
my_id.limit=floor((y-336)*(1/64))*64+364
with objRunner alarm[0]+=20
}
if image_speed<0.5 alarm[0]=190+random(300) else alarm[0]=320+random(500)
objWolf.crates+=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprWerewolfShadow,0,x,y-64,image_xscale,image_yscale,image_angle,image_blend,0.5)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
