// object end_text (index 24)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
y=480
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>-2080 y-=0.25 else {with tedfuzz instance_destroy()}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_text_ext_transformed(30,y,"Tedfuzz got his revenge on Giant Jed#Who had killed his friends and#eaten his bananas.#But how could he survive without them?####Despite his success, he died a#horrible and lonely death.#####And who knows...######Maybe you will one day too?############Made by cactus for GMClans.com####Thanks to Tedfuzz.com for allowing me to#use his characters.#######And thanks to TheAnemic/Biggt#for inspiration!",-1,-1,1.6,1.6,-2)
// --- end code ---
