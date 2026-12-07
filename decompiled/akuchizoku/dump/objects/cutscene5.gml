// object cutscene5 (index 161)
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

line[0]="Welcome#back, Stone!"
face[0]=dog_talk
index[0]=0
bg[0]=0
line[1]="We're glad that#you're feeling#better."
face[1]=dog_talk
index[1]=0
bg[1]=0
line[2]="..."
face[2]=workers_talk
index[2]=0
bg[2]=0
line[3]="Your double has#informed us#about the attack."
face[3]=dog_talk
index[3]=0
bg[3]=0
line[4]="If we don't prevent#it, 99% of us won't#be alive tomorrow."
face[4]=dog_talk
index[4]=0
bg[4]=0
line[5]="You mean here,#back at base?"
face[5]=sgtstone_talk
index[5]=1
bg[5]=0
line[6]="No, I'm talking#about mankind."
face[6]=dog_talk
index[6]=0
bg[6]=0
line[7]="Global numbers,#Stone..."
face[7]=dog_talk
index[7]=0
bg[7]=0
line[8]="I read history#books before#I came here..."
face[8]=dog_talk
index[8]=0
bg[8]=0
line[9]="There was quite a#lot written about#this attack..."
face[9]=dog_talk
index[9]=0
bg[9]=0
line[10]='August 5th, 2007#"Day of doom"'
face[10]=dog_talk
index[10]=0
bg[10]=0
line[11]="That's what it'll#be called."
face[11]=dog_talk
index[11]=0
bg[11]=0
line[12]="There's not much#known about what#exactly happened."
face[12]=dog_talk
index[12]=0
bg[12]=0
line[13]="It wasn't even#untill the third#attack that they"
face[13]=dog_talk
index[13]=0
bg[13]=0
line[14]='considered#a connection to#the "Akuchizoku".'
face[14]=dog_talk
index[14]=0
bg[14]=0
line[15]="And that theory#was discarded as#highly unlikely."
face[15]=dog_talk
index[15]=0
bg[15]=0
line[16]="Wait a minute..."
face[16]=sgtstone_talk
index[16]=1
bg[16]=0
line[17]='"August 5th 2005"'
face[17]=sgtstone_talk
index[17]=1
bg[17]=0
line[18]="The calendar said#1966 last time#I checked"
face[18]=sgtstone_talk
index[18]=1
bg[18]=0
line[19]="The world is#wondrous, Stone."
face[19]=dog_talk
index[19]=0
bg[19]=0
line[20]="I can't say#more than that."
face[20]=dog_talk
index[20]=0
bg[20]=0
line[21]="..."
face[21]=sgtstone_talk
index[21]=1
bg[21]=0
line[22]="Your mission is#the same as last#time..."
face[22]=dog_talk
index[22]=0
bg[22]=0
line[23]="Search and#destroy!"
face[23]=dog_talk
index[23]=2
bg[23]=0
line[24]="The attack takes#place in a world#that we believe"
face[24]=dog_talk
index[24]=0
bg[24]=0
line[25]="to be a twin#projection of the#milky way."
face[25]=dog_talk
index[25]=0
bg[25]=0
line[26]="We can't tell#you much more#than that."
face[26]=dog_talk
index[26]=0
bg[26]=0
line[27]="Good luck,#Stone!"
face[27]=dog_talk
index[27]=0
bg[27]=0
line[28]="But Japan is on#the other side of#he world..."
face[28]=sgtstone_talk
index[28]=1
bg[28]=0
line[29]="Don't worry,#Stone!"
face[29]=dog_talk
index[29]=0
bg[29]=0
line[30]="Japan is on the#other side of#that hatch!"
face[30]=dog_talk
index[30]=0
bg[30]=0
line[31]="Now get going!"
face[31]=dog_talk
index[31]=1
bg[31]=0
length=27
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
