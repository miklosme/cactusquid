// object objTable (index 2)
// sprite: sprTable
// mask: sprTableMask
// parent: -100
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(objBall)
{
if objBall.y>y+48 solid=0 else solid=1
}
// --- end code ---
