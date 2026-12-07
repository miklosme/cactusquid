// object objShop (index 23)
// sprite: sprite44
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
random_set_seed(global.shop)
hair=floor(random(6))
eyes=floor(random(6))
mouth=floor(random(6))
neck=floor(random(6))
shoulders=floor(random(6))
image_blend=global.color
i=0
repeat 9+global.jetpack
{
gun[i]=create_gun_sprite(floor(random(6)),floor(random(6)),floor(random(6)),floor(random(6)))
index[1,i]=index1
index[2,i]=index2
index[3,i]=index3
index[4,i]=index4
i+=1
}
set_properties_shop(9+global.jetpack)
if global.jetpack=0 {price[i]=50000 i+=1}
price[i]=250
select=0
h=random(255)
s=random(100)
v=70+random(70)
color=global.color2
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite(global.my_screen,0,0,0)
draw_my_sprite()
draw_sprite_filling(sprFacesHair,hair,x,y+2,color)
draw_sprite_filling(sprFacesEyes,eyes,x,y+2+5,color)
draw_sprite_filling(sprFacesMouths,mouth,x,y+2+12,color)
draw_sprite_filling(sprFacesNecks,neck,x,y+2+18,color)
draw_sprite_filling(sprFacesShoulders,shoulders,x,y+2+24,color)
i=0
start_x=189
repeat (9)+global.jetpack
{
draw_sprite_filling(gun[i],0,start_x,y+15,c_gray)
if i=select draw_sprite(sprSelect,0,start_x-13,y)
start_x+=32
i+=1
}
if global.jetpack=0
{
draw_sprite(sprItems,0,start_x-10,y)
if i=select draw_sprite(sprSelect,0,start_x-13,y)
start_x+=32
i+=1
}
draw_sprite(sprItems,1,start_x-10,y)
if i=select draw_sprite(sprSelect,0,start_x-13,y)
start_x+=32
i+=1


draw_set_color(c_white)
if select<=8+global.jetpack
{
index1=index[1,select]
index2=index[2,select]
index3=index[3,select]
index4=index[4,select]
draw_gun(x-22,y+68,c_gray)
draw_set_font(font0)
start_y=y+72
draw_text(x+112,start_y,"POWER: "+string(gpower[select]))
start_y+=12
draw_text(x+112,start_y,"RATE: "+string(floor(60/rate[select]))+"/s")
start_y+=12
draw_text(x+112,start_y,"SPEED: "+string((shotspeed[select]/4)*0.6)+"km/s")
start_y+=12
draw_text(x+112,start_y,"ACCURACY: "+string((100-accuracy[select]))+"%")
start_y=y+72
draw_text(x+188,start_y,"CLIP: "+string(maxammo[select]))
start_y+=12
draw_text(x+188,start_y,"RELOAD: "+string(mreload[select]/60)+"s")
start_y+=12
draw_text(x+188,start_y,"TYPE: "+get_type(projectile[select]))
start_y+=12
draw_text(x+188,start_y,"5x: "+yes_no(shotgun[select]))
}
draw_set_font(font1)
draw_text(x+264,y+74,"PRICE:  $"+dollar(price[select]))
draw_text(x+264,y+98,"BUDGET: $"+dollar(global.money))
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
sound_play(sndselect)
if global.money>price[select]
{
if select<=8+global.jetpack
{
global.money-=price[select]
sprite_delete(global.gun)
global.gun=create_gun_sprite(index[1,select],index[2,select],index[3,select],index[4,select])
global.rate=rate[select]
global.maxammo=maxammo[select]
global.gpower=gpower[select]
global.mreload=mreload[select]
global.shotgun=shotgun[select]
global.projectile=projectile[select]
global.accuracy=accuracy[select]
global.shotspeed=shotspeed[select]

global.my_rate[global.current]=rate[select]
global.my_maxammo[global.current]=maxammo[select]
global.my_gpower[global.current]=gpower[select]
global.my_mreload[global.current]=mreload[select]
global.my_shotgun[global.current]=shotgun[select]
global.my_projectile[global.current]=projectile[select]
global.my_accuracy[global.current]=accuracy[select]
global.my_shotspeed[global.current]=shotspeed[select]
global.my_index1[global.current]=index[1,select]
global.my_index2[global.current]=index[2,select]
global.my_index3[global.current]=index[3,select]
global.my_index4[global.current]=index[4,select]

}
else
{
global.money-=price[select]
if select=9 {if global.my_jetpack[global.current]=0 {global.my_jetpack[global.current]=1} else global.money+=price[select]}
if select=10 {global.bombs+=1}
}
}
// --- end code ---

// ===== EVENT: keypress X (type=9, subtype=88) =====
// --- code action ---
sound_play(sndselect)
global.jetpack=global.my_jetpack[global.current]
room=GamePlay
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
sound_play(sndselect)
if select<10 select+=1
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
sound_play(sndselect)
if select>0 select-=1
// --- end code ---
