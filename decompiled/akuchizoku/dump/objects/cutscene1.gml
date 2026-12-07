// object cutscene1 (index 86)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
SS_LoopSound(global.song4)
my_x=0
my_dir=90
position=0
change=0
pos=0
line[0]="Hello there mister#Stone, my name is Tim#White."
face[0]=doctor_talk
index[0]=0
bg[0]=0
line[1]="I was just trans-#fered here from#another institute."
face[1]=doctor_talk
index[1]=0
bg[1]=0
line[2]="I will be your new#therapist here at#CoalWood."
face[2]=doctor_talk
index[2]=0
bg[2]=0
line[3]="As you know, doctor#Brown quit his job#here last week."
face[3]=doctor_talk
index[3]=0
bg[3]=0
line[4]="Now tell me Frank,#why are you here?"
face[4]=doctor_talk
index[4]=0
bg[4]=0
line[5]="I've heard that it's#because I'm crazy."
face[5]=stone_talk
index[5]=0
bg[5]=0
line[6]="Now, don't be like#that, Frank..."
face[6]=doctor_talk
index[6]=3
bg[6]=0
line[7]="No one thinks#you're crazy."
face[7]=doctor_talk
index[7]=3
bg[7]=0
line[8]="I'd say you seem#quite bright..."
face[8]=doctor_talk
index[8]=3
bg[8]=0
line[9]="Just maybe a bit#confused?"
face[9]=doctor_talk
index[9]=0
bg[9]=0
line[10]="Yeah, I guess I am.#But you'll be too,#soon..."
face[10]=stone_talk
index[10]=1
bg[10]=0
line[11]="You're talking about#what you say is#going to happen"
face[11]=doctor_talk
index[11]=0
bg[11]=0
line[12]="next thursday?"
face[12]=doctor_talk
index[12]=0
bg[12]=0
line[13]="..."
face[13]=stone_talk
index[13]=0
bg[13]=0
line[14]="I'm sure you've#figured out that I've#read your files,"
face[14]=doctor_talk
index[14]=3
bg[14]=0
line[15]="But I'd really like#to hear your version#of the story."
face[15]=doctor_talk
index[15]=0
bg[15]=0
line[16]="Does it matter?#I can hardly believe#my own story."
face[16]=stone_talk
index[16]=0
bg[16]=0
line[17]="I know you had a#tough time with#doctor Brown,"
face[17]=doctor_talk
index[17]=0
bg[17]=0
line[18]="But can't you give#me a chance?"
face[18]=doctor_talk
index[18]=0
bg[18]=0
line[19]="I suppose."
face[19]=stone_talk
index[19]=3
bg[19]=0
line[20]="It all began next#thursday."
face[20]=stone_talk
index[20]=0
bg[20]=0
line[21]="I met someone..."
face[21]=stone_talk
index[21]=0
bg[21]=0
line[22]="Someone very#special."
face[22]=stone_talk
index[22]=0
bg[22]=0
length=22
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
if my_x>-1280 my_x-=1 else my_x=0
draw_sprite_ext(bgspr,bg[position],round(my_x*0.25)*4,0,8,8,0,c_white,1)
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
pos=0
}
exit
}
if my_dir<180 or pos<string_length(line[position]) exit
previous=face[position]
if face[position+1]=face[position] position+=1 else change=1
pos=0
// --- end code ---
