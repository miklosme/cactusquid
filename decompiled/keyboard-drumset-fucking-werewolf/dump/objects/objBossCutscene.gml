// object objBossCutscene (index 53)
// sprite: sprBlackboss
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
y=960+544
shake=0
addy=120
dir=0


warning1="WARNING! MASSIVE OBJECT DETECTED! APPROACHING RAPIDLY! MAXIMUM ALERT! HEAVY FIREPOWER EQUIPED! "
warning2="OBJECT IDENTIFIED! NAME: UNICRUSH no486 - HEIGHT: 100 METERS - WEIGHT: 100,000 TON - WEAPONRY: UNKNOWN "

limit1=string_length(warning1)
limit2=string_length(warning2)
text1=warning1+warning1+warning1
text2=warning2+warning2+warning2
text1=string_copy(text1,1,84)
text2=string_copy(text2,1,84)
count1=0
count2=0
alarm[0]=6
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
count1+=1
if count1>limit1+1 count1=1
count2-=1
if count2<0 count2=limit2-1

text1=warning1+warning1+warning1
text2=warning2+warning2+warning2
text1=string_copy(text1,count1,71)
text2=string_copy(text2,count2,71)

alarm[0]=6
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---




if round(random(20))=2 shake=3+random(4)
view_xview[0]=-shake+random(shake*2)
view_yview[0]=-shake+random(shake*2)
if shake>0 shake-=0.25


dir+=5

draw_set_color(merge_color(c_red,c_maroon,0.5+lengthdir_x(0.5,dir)))
draw_set_alpha(0.75-lengthdir_x(0.25,dir))
draw_set_halign(fa_left)
draw_set_font(fntSinging)
draw_text(12,room_height/2-144,text1)
draw_text(12,room_height/2+164,text2)
draw_set_font(fntBoss)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_rectangle(0,room_height/2-string_height("BOSSFIGHT!")*0.85-8,room_width,room_height/2-string_height("BOSSFIGHT!")*0.85,0)
draw_text_transformed(room_width/2+8,room_height/2,"BOSSFIGHT!",1,3,0)
draw_rectangle(0,room_height/2+string_height("BOSSFIGHT!")*1,room_width,room_height/2+string_height("BOSSFIGHT!")*1+8,0)
draw_set_alpha(1)
draw_sprite_ext(sprite_index,image_index,x-3+random(6),y-3+random(6),image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_sprite_ext(sprBlackhorse,image_index,x-3+random(6),y-3+random(6)-260*image_yscale-addy,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
x+=0.175
addy+=1
if y>room_height y-=1.75
// --- end code ---
