// object poppenkast (index 30)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_letter=1
my_string="POPPENKAST"
alarm[0]=45
start_x=52
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
action_next_room(0);

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
my_i=instance_create(start_x+my_letter*20,100,letter)
my_i.my_letter=string_copy(my_string,my_letter,1)
my_letter+=1
if my_letter-1<string_length(my_string) alarm[0]=8 else alarm[1]=220
// --- end code ---
