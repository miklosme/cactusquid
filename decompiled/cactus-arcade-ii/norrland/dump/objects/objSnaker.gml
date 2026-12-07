// object objSnaker (index 30)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=1
start=1
alarm[1]=100
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
global.my_room=rmForrest1
global.text="TILLBAKS TILL#VERKLIGHETEN!"
global.subtext="BACK TO REALITY!"
room_goto(rmMessage)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
alarm[0]=8
my_id=instance_create(x,y,objSnake)
my_id.image_index=start
start=0
// --- end code ---
