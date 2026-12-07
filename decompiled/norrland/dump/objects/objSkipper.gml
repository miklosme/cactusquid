// object objSkipper (index 107)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=1

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
//room_speed=15
// --- end code ---

// ===== EVENT: keypress 7 (type=9, subtype=55) =====
// --- code action ---
if keyboard_check(vk_shift) room=rmRoulette else room=rmQuestions
// --- end code ---

// ===== EVENT: keypress 6 (type=9, subtype=54) =====
// --- code action ---
if keyboard_check(vk_shift) {
global.mushrooms=3
global.meat=3
global.fishes=3
room=rmFeed
} else room=rmClimb
// --- end code ---

// ===== EVENT: keypress 5 (type=9, subtype=53) =====
// --- code action ---
if keyboard_check(vk_shift) room=rmChicken else room=rmFishes
// --- end code ---

// ===== EVENT: keypress 4 (type=9, subtype=52) =====
// --- code action ---
if keyboard_check(vk_shift) room=rmStabHead else room=rmCar
// --- end code ---

// ===== EVENT: keypress 3 (type=9, subtype=51) =====
// --- code action ---
if keyboard_check(vk_shift) room=rmBeatYourself else room=rmFishing
// --- end code ---

// ===== EVENT: keypress 2 (type=9, subtype=50) =====
// --- code action ---
if keyboard_check(vk_shift) room=rmStartFire else {
global.enemy=sprMooseAttack
room=rmFight
}
// --- end code ---

// ===== EVENT: keypress 1 (type=9, subtype=49) =====
// --- code action ---
if keyboard_check(vk_shift) room=rmBeer else room=rmMosquito
// --- end code ---
