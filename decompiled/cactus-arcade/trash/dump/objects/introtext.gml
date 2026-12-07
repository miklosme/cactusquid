// object introtext (index 20)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
count=-50
get_x=120
get_y=130
next=50
mystring="PLEASE FOLLOW THESE GUIDELINES:##PRESS Z TO BURN THE TRASH#PRESS X TO BURN THE BULLETS#PRESS Z+X TO BURN MORE TRASH#PRESS C TO SWITCH SHIP##DON'T BURN TOO LONG OR YOU DIE##DON'T LET THE TIME RUN OUT.#BURNING TRASH GIVES TIME.##PRESS ENTER TO START###GAME BY CACTUS#MUSIC BY DAWN"
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if count<string_length(mystring)
{
count+=0.5
if count>=1 and frac(count)=0
{
my_id=instance_create(get_x,get_y,letter)
my_id.myletter=string_copy(mystring,count,1)
if my_id.myletter="#" {get_x=120+random(25) get_y+=13} else get_x+=11
}
}
else
{
if !instance_exists(letter) {if next>0 next-=1 else room_goto_next()}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_alpha(0.1)
draw_set_color(c_black)
draw_rectangle(0,0,641,481,0)
draw_set_alpha(1)
// --- end code ---
