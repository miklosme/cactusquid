// object controls (index 52)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
order=0
alarm[0]=60
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
sound_play(switchpos)
if order=0 or order=3 or order=6
{
with movings
{
if ltarget<2 ltarget+=1 else ltarget=0
reload=10
}
}

if order=1 or order=8
{
with movings
{
if ttarget<2 ttarget+=1 else ttarget=0
reload=10
}
}

if order=2 or order=5
{
with movings
{
if btarget<2 btarget+=1 else btarget=0
reload=10
}
}

if order=4 or order=7 or order=9
{
with movings
{
if btarget<2 btarget+=1 else btarget=0
reload=10
}
}


alarm[0]=60
if order<9 order+=1 else order=0
// --- end code ---

// ===== EVENT: keypress W (type=9, subtype=87) =====
// --- code action ---
with movings
{
if ttarget<2 ttarget+=1 else ttarget=0
reload=10
}
// --- end code ---

// ===== EVENT: keypress S (type=9, subtype=83) =====
// --- code action ---
with movings
{
if btarget<2 btarget+=1 else btarget=0
reload=10
}
// --- end code ---

// ===== EVENT: keypress D (type=9, subtype=68) =====
// --- code action ---
with movings
{
if rtarget<2 rtarget+=1 else rtarget=0
reload=10
}
// --- end code ---

// ===== EVENT: keypress A (type=9, subtype=65) =====
// --- code action ---
with movings
{
if ltarget<2 ltarget+=1 else ltarget=0
reload=10
}
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
with movings
{
x+=add_x
y+=add_y
}
// --- end code ---

// ===== EVENT: keypress shift (type=9, subtype=16) =====
// --- code action ---
with movings
{
x-=add_x
y-=add_y
}
// --- end code ---
