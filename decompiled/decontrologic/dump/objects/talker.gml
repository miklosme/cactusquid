// object talker (index 5)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if instance_exists(message) or !place_meeting(x,y,you) exit
my_id=instance_create(x+12,y-28,message)
my_id.my_text=my_text
// --- end code ---
