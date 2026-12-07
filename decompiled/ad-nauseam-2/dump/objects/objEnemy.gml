// object objEnemy (index 8)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if object_index=objCenterShot exit
if floor(random(2))=1
{
if floor(random(2))=1 or instance_exists(objPlayer4) instance_create(x,y,objPowerDown) else instance_create(x,y,objPowerUp)
}
// --- end code ---
