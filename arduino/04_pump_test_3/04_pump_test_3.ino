/* TEST 4 — all three pumps, one at a time.
   Runs each for 4s with a 3s gap, then repeats.

   PUMPS MUST BE SITTING IN WATER. These are submersible pumps; running one
   dry burns it out in seconds.

   Only one pump is ever on at once, so the battery only sees one load.

   WIRING
     Relay 1  IN1 -> D7   (pump 1, Well > Palms)
     Relay 1  IN2 -> D8   (pump 2, Palms > Salicornia)
     Relay 2  IN1 -> D9   (pump 3, Salicornia > Shrimp)
     Pumps powered from the 6V holder on the second breadboard's rails.

   If a pump runs during the "all off" gap instead of its own slot, move that
   pump's outer screw wire to the other outer screw on its block.
*/
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

const uint8_t P1 = 7, P2 = 8, P3 = 9;
const uint8_t ON = LOW, OFF = HIGH;   // active-low board

void allOff() {
  digitalWrite(P1, OFF);
  digitalWrite(P2, OFF);
  digitalWrite(P3, OFF);
}

void setup() {
  pinMode(P1, OUTPUT); pinMode(P2, OUTPUT); pinMode(P3, OUTPUT);
  allOff();                       // before anything else, so nothing kicks
  Serial.begin(115200);
  lcd.init(); lcd.backlight();
}

void say(const char* a, const char* b) {
  lcd.clear();
  lcd.setCursor(0, 0); lcd.print(a);
  lcd.setCursor(0, 1); lcd.print(b);
  Serial.println(b);
}

void run(uint8_t pin, const char* title, const char* label) {
  say(title, label);
  digitalWrite(pin, ON);
  delay(4000);
  digitalWrite(pin, OFF);
  say("All off", "wait...");
  delay(3000);
}

void loop() {
  run(P1, "Pump 1", "Well > Palms");
  run(P2, "Pump 2", "Palms > Salic");
  run(P3, "Pump 3", "Salic > Shrimp");
}
