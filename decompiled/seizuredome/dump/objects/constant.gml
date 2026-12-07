// object constant (index 24)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
var v; v = get_integer("Enter the number of example you wish to see (1,2,or 3)",1);
e[1] = example1;
e[2] = example2;
e[3] = example3;
if (v < 1 or v > 3) { v = 1; };
instance_create(0,0,e[v]);
visualreset = 1;

a[0] = visual1;
a[1] = visual2;
a[2] = visual3;
a[3] = objDSP;

if (v = 2 or v = 3) { instance_destroy(); };
// --- end code ---

// ===== EVENT: other user0 (type=7, subtype=10) =====
// --- code action ---
var count; count = 0;
while (count < 4) {
      with (a[count]) { instance_destroy(); };
      count += 1;
};
// --- end code ---

// ===== EVENT: keypress 4 (type=9, subtype=52) =====
// --- code action ---
event_user(0);
instance_create(0,0,objDSP);
// --- end code ---

// ===== EVENT: keypress 3 (type=9, subtype=51) =====
// --- code action ---
event_user(0);
instance_create(0,0,visual3);
// --- end code ---

// ===== EVENT: keypress 2 (type=9, subtype=50) =====
// --- code action ---
event_user(0);
instance_create(0,0,visual2);
// --- end code ---

// ===== EVENT: keypress 1 (type=9, subtype=49) =====
// --- code action ---
event_user(0);
visualreset = 1;
instance_create(0,0,visual1);
// --- end code ---
