// object instructions_obj (index 54)
// sprite: sprite20
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.01
draw_x=x
draw_y=y
my_y=y
my_x=x
image_alpha=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_alpha=showtitle.alpha
image_angle=-showtitle.my_angle
x+=-0.1+random(0.2)
y+=-0.1+random(0.2)
if round(random(30))=1 x=my_x
if round(random(30))=1 y=my_x
// --- end code ---
