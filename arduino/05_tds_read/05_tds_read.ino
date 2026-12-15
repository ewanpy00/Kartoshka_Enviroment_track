/* TEST 5 — TDS probe only. Prints raw + ppm once a second.
   Use this to calibrate. Probe wires: VCC->5V  GND->GND  A->A0 */
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

const uint8_t TDS_PIN = A0;

float readPpm() {
  long sum = 0;
  for (int i = 0; i < 30; i++) { sum += analogRead(TDS_PIN); delay(5); }
  float v = (sum / 30.0) * 5.0 / 1024.0;
  // Standard TDS curve, 25 C assumed.
  float ppm = (133.42*v*v*v - 255.86*v*v + 857.39*v) * 0.5;
  return ppm < 0 ? 0 : ppm;
}

void setup() {
  Serial.begin(115200);
  lcd.init(); lcd.backlight();
}

void loop() {
  int raw = analogRead(TDS_PIN);
  float ppm = readPpm();
  Serial.print("raw="); Serial.print(raw);
  Serial.print("  ppm="); Serial.println(ppm, 0);
  lcd.clear(); lcd.setCursor(0,0); lcd.print("TDS ");
  lcd.print(ppm, 0); lcd.print(" ppm");
  lcd.setCursor(0,1); lcd.print("raw "); lcd.print(raw);
  delay(1000);
}
