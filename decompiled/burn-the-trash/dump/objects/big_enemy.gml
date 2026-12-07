// object big_enemy (index 9)
// sprite: -1
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(bpiece) {instance_destroy() gameplay.time+=150 gameplay.myscore+=150}
if y<180 vspeed=3 else {if vspeed>0 vspeed-=0.1}
with bpiece vspeed=big_enemy.vspeed
// --- end code ---
