// object cutscene7 (index 185)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_x=0
my_dir=90
position=0
change=0
pos=0

line[0]="Good evening,#stone!"
face[0]=dog_talk
index[0]=0
bg[0]=0
line[1]="You look good,#considering the#circumstances."
face[1]=dog_talk
index[1]=0
bg[1]=0
line[2]="..."
face[2]=stone_talk
index[2]=1
bg[2]=0
line[3]="I'd like to#introduce you to#another wonder."
face[3]=dog_talk
index[3]=0
bg[3]=0
line[4]="Your duplicate#found her for#us in Jamaica."
face[4]=girl_talk
index[4]=0
bg[4]=0
line[5]="..."
face[5]=sgtstone_talk
index[5]=1
bg[5]=0
line[6]="She's another body#double it seems."
face[6]=dog_talk
index[6]=0
bg[6]=0
line[7]="Another result#of your exposure#to that thing..."
face[7]=dog_talk
index[7]=0
bg[7]=0
line[8]="That thing you flew#into back in 66."
face[8]=dog_talk
index[8]=0
bg[8]=0
line[9]="Onto the mission..."
face[9]=dog_talk
index[9]=0
bg[9]=0
line[10]="The attack#you're preventing#took place in#"
face[10]=dog_talk
index[10]=0
bg[10]=0
line[11]="Paris, year#3001."
face[11]=dog_talk
index[11]=0
bg[11]=0
line[12]="Their target is#a global network#station."
face[12]=dog_talk
index[12]=0
bg[12]=0
line[13]="Once there, they#will send out#a message."
face[13]=dog_talk
index[13]=0
bg[13]=0
line[14]="We don't know#exactly what kind#of message."
face[14]=dog_talk
index[14]=0
bg[14]=0
line[15]="Seems like those#who saw it died#instantly..."
face[15]=dog_talk
index[15]=0
bg[15]=0
line[16]="Huh?"
face[16]=sgtstone_talk
index[16]=1
bg[16]=0
line[17]="I'd fill you in#on the details, but#we have no time."
face[17]=dog_talk
index[17]=0
bg[17]=0
line[18]="The attack force#is relatively#small."
face[18]=dog_talk
index[18]=0
bg[18]=0
if global.difficulty=0 line[19]="There's two#guardians and five#heavy units."  else line[19]="There's two#guardians and two#heavy units." 
face[19]=dog_talk
index[19]=0
bg[19]=0
line[20]="But you've only#got five minutes#to destroy them."
face[20]=dog_talk
index[20]=0
bg[20]=0
line[21]="..."
face[21]=sgtstone_talk
index[21]=1
bg[21]=0
line[22]="The atmosphere#is severly damaged,#and your ship"
face[22]=dog_talk
index[22]=0
bg[22]=0
line[23]="can't handle a#lot of exposure."
face[23]=dog_talk
index[23]=0
bg[23]=0
line[24]="So, be quick,#stone."
face[24]=dog_talk
index[24]=0
bg[24]=0
line[25]="..."
face[25]=sgtstone_talk
index[25]=0
bg[25]=0
line[26]="Now gear up,#and get ready!"
face[26]=dog_talk
index[26]=0
bg[26]=0
length=26
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if change=0
{
if my_dir<180 and !instance_exists(fade_in) my_dir+=5
}
else
{
if my_dir>90 my_dir-=5 else {change=0 position+=1}
}
if my_x>-1920 my_x-=2 else my_x=0
draw_sprite_ext(bgspr2,bg[position],round(my_x*0.25)*4,0,8,8,0,c_white,1)
draw_sprite_ext(face[position],index[position],round((640+lengthdir_x(640,my_dir))*0.25)*4,0,8,8,0,c_white,1)
draw_sprite_ext(bubble_spr,(my_dir-90)*0.1,0,0,8,8,0,c_white,1)
if my_dir=180 and !instance_exists(fade_out)
{
if pos<string_length(line[position]) pos+=1
draw_set_color(c_yellow)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_text_transformed(205,372,string_upper(string_copy(line[position],1,pos)),4,4,0)
draw_set_halign(fa_left)
draw_set_valign(fa_top)
}
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
if !instance_exists(fade_out) instance_create(x,y,fade_out)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if position=length 
{
if !instance_exists(fade_out)
{
instance_create(0,0,fade_out)
}
exit
}
if my_dir<180 or pos<string_length(line[position]) exit
previous=face[position]
if face[position+1]=face[position] position+=1 else change=1
pos=0
// --- end code ---
