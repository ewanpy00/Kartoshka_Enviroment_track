/* DEMO — the real thing.
   Reads the probe, decides which pump runs, shows it, and sends JSON
   to the laptop in the format the website already expects.

   Probe: VCC->5V  GND->GND  A->A0
   Relay: IN1->D7  IN2->D8

   >>> AFTER CALIBRATION, EDIT THIS ONE NUMBER <<< */
const int FRESH_MAX_PPM = 300;   // below = water palms, above = send to Salicornia

#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

const uint8_t P1 = 7, P2 = 8, TDS_PIN = A0;
const uint8_t ON = LOW, OFF = HIGH;
const bool PROBE_FITTED = true;  // set false to run without the probe

float readPpm() {
  long sum = 0;
  for (int i = 0; i < 30; i++) { sum += analogRead(TDS_PIN); delay(3); }
  float v = (sum / 30.0) * 5.0 / 1024.0;
  float ppm = (133.42*v*v*v - 255.86*v*v + 857.39*v) * 0.5;
  return ppm < 0 ? 0 : ppm;
}

void setup() {
  pinMode(P1, OUTPUT); pinMode(P2, OUTPUT);
  digitalWrite(P1, OFF); digitalWrite(P2, OFF);
  Serial.begin(115200);
  lcd.init(); lcd.backlight();
  lcd.print("Liwa Farms");
  delay(1200);
}

void loop() {
  bool p1 = false, p2 = false;
  float ppm = -1;

  if (PROBE_FITTED) {
    ppm = readPpm();
    // Only ever one pump at a time.
    if (ppm < FRESH_MAX_PPM) p1 = true; else p2 = true;
  }

  digitalWrite(P1, p1 ? ON : OFF);
  digitalWrite(P2, p2 ? ON : OFF);

  lcd.clear();
  lcd.setCursor(0,0);
  if (PROBE_FITTED) { lcd.print(ppm, 0); lcd.print(" ppm"); }
  else              { lcd.print("no probe"); }
  lcd.setCursor(0,1);
  if (p1)      lcd.print("Well > Palms");
  else if (p2) lcd.print("Palms > Salic");
  else         lcd.print("idle");

  // JSON line for the website (serialContract.js format)
  Serial.print("{\"t\":");    Serial.print(millis());
  Serial.print(",\"tds\":");  if (PROBE_FITTED) Serial.print(ppm, 0); else Serial.print("null");
  Serial.print(",\"temp\":null,\"pumps\":[");
  Serial.print(p1 ? 1 : 0); Serial.print(",");
  Serial.print(p2 ? 1 : 0); Serial.print(",0,0,0],\"probe\":");
  Serial.print(PROBE_FITTED ? "true" : "false");
  Serial.println("}");

  delay(1000);
}
