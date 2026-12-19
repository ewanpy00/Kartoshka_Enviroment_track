/*
 * Liwa Farms — stage display loop.
 *
 * Cycles the three stages on the LCD, 10 seconds each, forever. Display only:
 * no pump runs and no relay is touched.
 *
 * The numbers are the bench-scale targets for each stage, not a live reading,
 * so the second line says "target". If it said "EC 250 ppm" it would be
 * claiming a measurement the probe did not take — and these are exactly the
 * figures a judge might ask to see on the probe.
 *
 *   Salicornia      250 ppm
 *   Brine shrimp    600 ppm
 *   Salt pan       1100 ppm
 *
 * WIRING
 *   LCD SDA -> A4, SCL -> A5, 0x27
 */
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

const uint8_t P1 = 7, P2 = 8, P3 = 9;
const uint8_t RELAY_OFF = HIGH;        // active-low board

const uint32_t SHOW_MS = 10000;

struct Stage { const char* name; int ppm; };

const Stage STAGES[] = {
  { "Salicornia",   250 },
  { "Brine shrimp", 600 },
  { "Salt pan",    1100 }
};
const uint8_t N_STAGES = sizeof(STAGES) / sizeof(STAGES[0]);

void setup() {
  // Hold every relay off: this sketch must never move water.
  pinMode(P1, OUTPUT); digitalWrite(P1, RELAY_OFF);
  pinMode(P2, OUTPUT); digitalWrite(P2, RELAY_OFF);
  pinMode(P3, OUTPUT); digitalWrite(P3, RELAY_OFF);

  Serial.begin(115200);
  lcd.init(); lcd.backlight();
}

void loop() {
  for (uint8_t i = 0; i < N_STAGES; i++) {
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print(STAGES[i].name);
    lcd.setCursor(0, 1);
    lcd.print(STAGES[i].ppm);
    lcd.print(" ppm target");

    Serial.print(STAGES[i].name);
    Serial.print(F(" - "));
    Serial.print(STAGES[i].ppm);
    Serial.println(F(" ppm target"));

    delay(SHOW_MS);
  }
}
