// object objWorstGameEver (index 0)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if round(random(0.75))=0 my_text="We are making this "+gametype()+" where you#are this "+animal()+" who's "+activity()+"#and there's these "+evils()+" who#"+activity2()+"." else my_text="We had this crazy idea for a "+gametype()+"#about "+animals()+" and "+evils()+" and the player's#"+activity()+"."
if global.theme=0 my_text=choose("I hope the food's better#than last year...","I hope the food's better#than last year...","I hope the food's better#than last year...","I hope the food's better#than last year...","I hope the food's better#than last year...","I hope the theme is better#than last year!","Where are the showers?","Why are there cameras everywhere?","How do you get wifi?","I hope the keynote is better#than last year...")
/*choose(
"We are making this "+gametype()+" where you#are this "+animal()+" who's "+activity()+"#and there's these "+evils()+" who#"+activity2()+".",
"I think we might make a "+gametype()+"#about "+evils()+".",
"We're gonna make a "+gametype()+"#called "+choose(animal(),withoutevil())+" vs "+choose(withoutevil(),animal())+".",
"We had this crazy idea for a "+gametype()+"#about "+animals()+" and "+evils()+" and the player's#"+activity()+".",
"I wanna make a game about these "+animals()+"#in "+place()+". It's kind of a "+gametype()+".",
"We're making a game about this "+animal()+" who's#"+activity()+"."
)*/
background_color=make_color_hsv(random(255),150,100)
color=make_color_hsv(random(255),150,200)
index=floor(random(4))
wait=10
// --- end code ---

// ===== EVENT: mouse global_left_pressed (type=6, subtype=53) =====
// --- code action ---
if wait>0 exit
my_text=
choose(
"We are making this "+gametype()+" where you#are this "+animal()+" who's "+activity()+"#and there's these "+evils()+" who#"+activity2()+".",
"I think we might make a "+gametype()+"#about "+evils()+".",
"We're gonna make a "+gametype()+"#called "+choose(animal(),withoutevil())+" vs "+choose(withoutevil(),animal())+".",
"We had this crazy idea for a "+gametype()+"#about "+animals()+" and "+evils()+" and the player's#"+activity()+".",
"I wanna make a game about these "+animals()+"#in "+place()+". It's kind of a "+gametype()+".",
"We're making a game about this "+animal()+" who's#"+activity()+"."
)
index=floor(random(4))
background_color=make_color_hsv(random(255),150,100)
color=make_color_hsv(random(255),150,200)
room=rmGameJam
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if wait>0 wait-=1
draw_set_font(font0)
draw_set_color(c_dkgray)
draw_set_halign(fa_center)
draw_text_transformed(room_width/2+2,room_height*0.1+2,string_upper(my_text),3,3,0)
draw_set_color(color)
draw_text_transformed(room_width/2,room_height*0.1,string_upper(my_text),3,3,0)
draw_sprite_ext(sprPeople,index,room_width,room_height,5,5,0,color,1)
// --- end code ---
