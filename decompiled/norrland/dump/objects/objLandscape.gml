// object objLandscape (index 62)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.level=22 {
lake_x1=400+random(300)
instance_create(lake_x1,0,objInvisibleWall)
lake_x2=1500+random(300)
instance_create(lake_x2-16,0,objInvisibleWall)
}
if global.level=1 {

start_y=global.last_y
last_y=start_y
dirt_x1=0
dirt_x2=1024
i=0
repeat (room_width*(1/32))
{
my_id=instance_create(i*32,start_y,objBlock)
if i*32<dirt_x2 my_id.image_blend=make_color_hsv(0,50,160-(last_y)*0.15-5+random(10)) else my_id.image_blend=make_color_hsv(100,50,160-(start_y)*0.15-5+random(10))
if i>0 {
if start_y<last_y {
my_id=instance_create(i*32-16,last_y-16,objBlockSmall)
if i*32<dirt_x2 my_id.image_blend=make_color_hsv(0,50,160-(last_y)*0.15-5+random(10)) else my_id.image_blend=make_color_hsv(100,50,160-(start_y)*0.15-5+random(10))
}
if start_y>last_y {
my_id=instance_create(i*32,start_y-16,objBlockSmall)
if i*32<dirt_x2 my_id.image_blend=make_color_hsv(0,50,160-(last_y)*0.15-5+random(10)) else my_id.image_blend=make_color_hsv(100,50,160-(last_y)*0.15-5+random(10))
}
}
last_y=start_y
ii=1
repeat (ceil((480-(start_y+32))*(1/32))) {
tile_add(background2,0,0,32,32,i*32,start_y+ii*32,0)
if i*32<dirt_x2 tile_set_blend(tile_layer_find(0,i*32,start_y+ii*32),make_color_hsv(0,50,160-(start_y+ii*32)*0.15-5+random(10))) else tile_set_blend(tile_layer_find(0,i*32,start_y+ii*32),make_color_hsv(100,50,160-(start_y+ii*32)*0.15-5+random(10)))
ii+=1
}
i+=1
if round(random(1)) and (i*32>dirt_x2) start_y+=round(-2+round(random(4)))*32
if start_y<160 start_y=160
if start_y>448 start_y=448
global.last_y=start_y
}

my_id=instance_create(128,0,objPlayerCar)
with my_id move_contact_solid(270,1000)


}

else {

start_y=global.last_y
last_y=start_y
if global.level<22 or global.level>22 {
i=0
repeat (room_width*(1/32))
{
my_id=instance_create(i*32,start_y,objBlock)
my_id.image_blend=make_color_hsv(100,50,160-(start_y)*0.15-5+random(10))
if i>0 {
if start_y<last_y {
my_id=instance_create(i*32-16,last_y-16,objBlockSmall)
my_id.image_blend=make_color_hsv(100,50,160-(start_y)*0.15-5+random(10))
}
if start_y>last_y {
my_id=instance_create(i*32,start_y-16,objBlockSmall)
my_id.image_blend=make_color_hsv(100,50,160-(last_y)*0.15-5+random(10))
}
}
last_y=start_y
ii=1
repeat (ceil((480-(start_y+32))*(1/32))) {
tile_add(background2,0,0,32,32,i*32,start_y+ii*32,0)
tile_set_blend(tile_layer_find(0,i*32,start_y+ii*32),make_color_hsv(100,50,160-(start_y+ii*32)*0.15-5+random(10)))
ii+=1
}
i+=1
if round(random(1)) start_y+=round(-2+round(random(4)))*32
if start_y<160 start_y=160
if start_y>448 start_y=448
global.last_y=start_y
}
} else {




i=0
repeat (room_width*(1/32))
{
if i*32>lake_x1 and (i-1)*32<lake_x1 start_y+=32
if start_y>448 start_y=448
if i*32<lake_x1 or i*32>lake_x2 {
my_id=instance_create(i*32,start_y,objBlock)
if (i*32>lake_x1-48 and i*32<lake_x2) or (i*32<lake_x2+48 and i*32>lake_x1) my_id.image_blend=make_color_hsv(0,50,160-(start_y)*0.15-5+random(10)) else my_id.image_blend=make_color_hsv(100,50,160-(start_y)*0.15-5+random(10))
if i>0 {
if start_y<last_y {
my_id=instance_create(i*32-16,last_y-16,objBlockSmall)
if (i*32>lake_x1-48 and i*32<lake_x2) or (i*32<lake_x2+48 and i*32>lake_x1) my_id.image_blend=make_color_hsv(0,50,160-(start_y)*0.15-5+random(10)) else my_id.image_blend=make_color_hsv(100,50,160-(start_y)*0.15-5+random(10))
}
if start_y>last_y {
my_id=instance_create(i*32,start_y-16,objBlockSmall)
if (i*32>lake_x1-48 and i*32<lake_x2) or (i*32<lake_x2+48 and i*32>lake_x1) my_id.image_blend=make_color_hsv(0,50,160-(last_y)*0.15-5+random(10)) else my_id.image_blend=make_color_hsv(100,50,160-(last_y)*0.15-5+random(10))
}
}
last_y=start_y
ii=1
repeat (ceil((480-(start_y+32))*(1/32))) {
tile_add(background2,0,0,32,32,i*32,start_y+ii*32,0)
if (i*32>lake_x1-48 and i*32<lake_x2) or (i*32<lake_x2+48 and i*32>lake_x1) tile_set_blend(tile_layer_find(0,i*32,start_y+ii*32),make_color_hsv(0,50,160-(start_y+ii*32)*0.15-5+random(10))) else tile_set_blend(tile_layer_find(0,i*32,start_y+ii*32),make_color_hsv(100,50,160-(start_y+ii*32)*0.15-5+random(10)))
ii+=1
}
i+=1
if round(random(1)) start_y+=round(-2+round(random(4)))*32
if start_y<160 start_y=160
if start_y>448 start_y=448
}
else {
my_id=instance_create(i*32,start_y,objBlock)
my_id.image_blend=make_color_hsv(150,100,140-(start_y)*0.15-5+random(10))
last_y=start_y
ii=1
repeat (ceil((480-(start_y+32))*(1/32))) {
tile_add(background2,0,0,32,32,i*32,start_y+ii*32,0)
tile_set_blend(tile_layer_find(0,i*32,start_y+ii*32),make_color_hsv(150,100,140-(start_y+ii*32)*0.15-5+random(10)))
ii+=1
}
i+=1
}
global.last_y=start_y
}





}
}


if global.level=22 {
instance_create(lake_x1-64,0,objGoFishing)
instance_create(lake_x1+128,0,objBoat)
}
//animal=10

if global.level=13 mushrooms=1 else mushrooms=0
if global.level=21 bears=1 else bears=0
if global.level=11 birds=1 else birds=0
rocks=round(random(1.2))
if global.level=6 or global.level=26 mooses=1 else mooses=0
if global.level=15 deers=1 else deers=0
if global.level=19 wolves=1 else wolves=0
if global.level=17 or global.level=3 or global.level=12 twigtree=1 else twigtree=0
if global.level=3 rabbits=1 else rabbits=0
if global.level=2 or global.level=14 or global.level=23 instance_create(300+random(room_width-600),-10,objMosquitoAttack)
if global.level=18 instance_create(300+random(room_width-600),-10,objClimbTree)
if global.level=10 or global.level=23 {
instance_create(300+random(room_width-600),-10,objFoodAttack)
}
if global.level=4 or global.level=8 or global.level=12 or global.level=16 or global.level=20 or global.level=24 or global.level=28 {
instance_create(300+random(room_width-600),-10,objSleepAttack)
}
if global.level=23 or global.level=5 {
instance_create(300+random(room_width-600),-10,objBeerAttack)
}
if global.level=7 or global.level=25 {
instance_create(300+random(room_width-600),-10,objShitAttack)
}
if global.level=9 or global.level=25 {
instance_create(300+random(room_width-600),-10,objPeeAttack)
}
if global.level=14 {
instance_create(300+random(room_width-600),-10,objPornAttack)
}

if global.level=22 {
rocks=0
}


if mushrooms=1 {
repeat (3+random(10)) {
instance_create(random(room_width),0,objMushroom)
}
}

if bears=1 {
repeat (1+random(3)) {
instance_create(520+random(room_width-520),0,choose(objBear,objBearCub))
}
}

if mooses=1 {
repeat (1+random(4)) {
instance_create(520+random(room_width-520),0,objMoose)
}
}

if wolves=1 {
repeat (1+random(2)) {
instance_create(520+random(room_width-520),0,objWolf)
}
}

if deers=1 {
repeat (1+random(4)) {
instance_create(520+random(room_width-520),0,objDeer)
}
}

if twigtree=1 {
repeat (1) {
instance_create(520+random(room_width-520),0,objTwigTree)
}
}

if rabbits=1 {
repeat (1+random(5)) {
instance_create(520+random(room_width-520),0,objRabbit)
}
}

if birds=1 {
repeat (3+random(20)) {
instance_create(300+random(room_width-300),0,objBird)
}
}

if rocks=1 {
repeat (10+random(20)) {
instance_create(random(room_width),0,objRocks)
}
}

if global.level=1 instance_create(128,0,objPlayer) else instance_create(0,0,objPlayer)
// --- end code ---
