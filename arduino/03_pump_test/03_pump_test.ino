/* TEST 3 — pumps. Runs CH1 for 5s, pause, CH2 for 5s, pause. Repeats.
   Pumps must be sitting in water. */
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

const uint8_t P1 = 7, P2 = 8;
const uint8_t ON = LOW, OFF = HIGH;

void setup() {
  pinMode(P1, OUTPUT); pinMode(P2, OUTPUT);
  digitalWrite(P1, OFF); digitalWrite(P2, OFF);
  Serial.begin(115200);
  lcd.init(); lcd.backlight();
}

void say(const char* a, const char* b) {
  lcd.clear(); lcd.setCursor(0,0); lcd.print(a);
  lcd.setCursor(0,1); lcd.print(b); Serial.println(b);
}

void loop() {
  say("Pump 1", "Well > Palms");
  digitalWrite(P1, ON);  delay(5000); digitalWrite(P1, OFF);
  say("Both off", "wait...");        delay(3000);
  say("Pump 2", "Palms > Salic");
  digitalWrite(P2, ON);  delay(5000); digitalWrite(P2, OFF);
  say("Both off", "wait...");        delay(3000);
}
