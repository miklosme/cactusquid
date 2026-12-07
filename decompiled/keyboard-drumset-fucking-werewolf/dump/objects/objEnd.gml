// object objEnd (index 77)
// sprite: sprEndWolf
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
text[0]="MUSIC BY#FUCKING WEREWOLF ASSO"
text[1]="GRAPHICS BY#D.W (FUCKING WEREWOLF)"
text[3]="GAME BY#CACTUS"
text[2]="SOUNDS BY#GBSR"
text[4]="THE END"
current=-1
alpha=0
image_xscale=4
image_yscale=4
shake=0
shake=25
if global.getcd=1 alarm[0]=400
index=0
show_cd=0
sound_stop(sndBossDie)
sound_stop(sndUnicornCry)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
show_cd=1
sound_play(sndCD)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if index<15 index+=0.25 else index=0
if current_time-objTimer.start>165280 and current=-1 {alpha=1.25 current+=1}
if current_time-objTimer.start>166100 and current=0 {alpha=1.25 current+=1}
if current_time-objTimer.start>166880 and current=1 {alpha=1.25 current+=1}
if current_time-objTimer.start>167710 and current=2 {alpha=1.25 current+=1}
if current_time-objTimer.start>168490 and current=3 {alpha=1.25 current+=1}
if alpha>0 and current<4 alpha-=0.035

draw_set_font(fntTitleScreen)
draw_set_halign(fa_center)
if current>-1 and current<4 {
draw_set_alpha(alpha)
draw_set_color(c_white)
draw_text_transformed(room_width/2,room_height/2-32,text[current],2,2,0)
draw_set_alpha(1)
}
if current>=4 {
my_y=0
last_y=0
while my_y<room_height {
my_y+=random(48)
draw_set_color(make_color_hsv(random(255),100,255))
if round(random(12))=2 draw_set_color(c_white)
if round(random(12))=2 draw_set_color(c_black)
draw_rectangle(0,last_y,room_width,my_y,0)
last_y=my_y
}

if round(random(10))=2 {if shake<10 shake=10 }//image_xscale=3.95+random(0.1)}
if round(random(10))=2 {if shake<10 shake=10 }//image_yscale=3.95+random(0.1)}
if round(random(10))=2 {if shake<10 shake=10 image_angle=-2.5+random(5)}
image_xscale*=1.02
image_yscale=image_xscale

 image_blend=make_color_hsv(random(255),255,255)
if shake>0 shake-=1
draw_sprite_ext(sprite_index,image_index,room_width/2-shake+random(shake*2),room_height/2-shake+random(shake*2),image_xscale,image_yscale,image_angle,image_blend,image_alpha)

draw_set_color(merge_color(c_yellow,c_lime,random(1)))
//draw_text_transformed(room_width/2,room_height/2-32,text[current],5,5,0)
}

if show_cd=1 {
draw_sprite_ext(sprCd,index,room_width/2,room_height/3,5,5,0,c_white,1)
draw_set_font(fntTitleScreen)
draw_set_halign(fa_center)
draw_set_color(c_black)
draw_text_transformed(room_width/2-2,room_height/1.5,"EXTRA UNLOCKED!!#URL: http://www.mediafire.com/fwa#CLICK 'BONUS PACK'#PASSWORD: stealcds",2,2,0)
draw_text_transformed(room_width/2+2,room_height/1.5,"EXTRA UNLOCKED!!#URL: http://www.mediafire.com/fwa#CLICK 'BONUS PACK'#PASSWORD: stealcds",2,2,0)
draw_text_transformed(room_width/2,room_height/1.5-2,"EXTRA UNLOCKED!!#URL: http://www.mediafire.com/fwa#CLICK 'BONUS PACK'#PASSWORD: stealcds",2,2,0)
draw_text_transformed(room_width/2,room_height/1.5+2,"EXTRA UNLOCKED!!#URL: http://www.mediafire.com/fwa#CLICK 'BONUS PACK'#PASSWORD: stealcds",2,2,0)
draw_set_color(merge_color(c_lime,c_yellow,random(1)))
draw_text_transformed(room_width/2,room_height/1.5,"EXTRA UNLOCKED!!#URL: http://www.mediafire.com/fwa#CLICK 'BONUS PACK'#PASSWORD: stealcds",2,2,0)
}
// --- end code ---
