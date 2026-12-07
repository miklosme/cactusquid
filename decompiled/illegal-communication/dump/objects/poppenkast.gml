// object poppenkast (index 20)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_string="POPPENKAST"
letter=1
delay=90
alarm[0]=450
jbfmod_init(3,16);
jbfmod_load_song(1,'ghidorah-from_summer_to_winter.xm');
jbfmod_play_song(1);
jbfmod_set_master_volume(355)
message_text_font('fixedsys',8,c_white,0)
message_background(background0)
message_button(sprite1)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
action_next_room(0);

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if delay>0 delay-=1 else 
{
delay=15
if letter<string_length(my_string)+1 
{
letter_create=instance_create(x+letter*32,y,intro_letter)
letter_create.my_letter=string_copy(my_string,letter,1)
letter+=1
}
}
// --- end code ---
