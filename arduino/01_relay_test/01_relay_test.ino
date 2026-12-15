/*
 * Liwa Farms — Test 1: relays and LCD
 *
 * Proves the wiring before any water is involved. Clicks each relay in turn
 * and shows which channel is on. No pumps need to be connected yet.
 *
 * WIRING (Arduino Uno)
 *   LCD   GND -> GND   VCC -> 5V   SDA -> A4   SCL -> A5
 *   Relay GND -> GND   VCC -> 5V   IN1 -> D7   IN2 -> D8
 *
 * LIBRARY NEEDED
 *   Arduino IDE -> Sketch -> Include Library -> Manage Libraries
 *   search "LiquidCrystal I2C" -> install the one by Frank de Brabander
 *
 * This module is ACTIVE LOW: LOW = relay ON, HIGH = relay OFF.
 */

#include <Wire.h>
#include <LiquidCrystal_I2C.h>

const uint8_t PIN_RELAY_1 = 7;   // Well -> Palms
const uint8_t PIN_RELAY_2 = 8;   // Palms -> Salicornia

// Active-low board: naming them makes the rest of the code read correctly.
const uint8_t RELAY_ON  = LOW;
const uint8_t RELAY_OFF = HIGH;

// These screens ship at one of two addresses; we find it rather than guess.
LiquidCrystal_I2C* lcd = nullptr;
uint8_t lcdAddress = 0;

uint8_t findLcd() {
  for (uint8_t addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      if (addr == 0x27 || addr == 0x3F) return addr;
    }
  }
  return 0;
}

void setup() {
  // Relays OFF before anything else, so nothing clicks on power-up.
  pinMode(PIN_RELAY_1, OUTPUT);
  pinMode(PIN_RELAY_2, OUTPUT);
  digitalWrite(PIN_RELAY_1, RELAY_OFF);
  digitalWrite(PIN_RELAY_2, RELAY_OFF);

  Serial.begin(115200);
  Wire.begin();

  lcdAddress = findLcd();
  if (lcdAddress) {
    lcd = new LiquidCrystal_I2C(lcdAddress, 16, 2);
    lcd->init();
    lcd->backlight();
    lcd->setCursor(0, 0);
    lcd->print("Liwa Farms");
    lcd->setCursor(0, 1);
    lcd->print("Relay test");
    Serial.print("LCD found at 0x");
    Serial.println(lcdAddress, HEX);
  } else {
    Serial.println("No LCD found at 0x27 or 0x3F - check SDA/SCL wiring");
  }

  delay(1500);
}

void show(const char* line1, const char* line2) {
  Serial.println(line2);
  if (!lcd) return;
  lcd->clear();
  lcd->setCursor(0, 0);
  lcd->print(line1);
  lcd->setCursor(0, 1);
  lcd->print(line2);
}

void loop() {
  show("Channel 1", "Well > Palms ON");
  digitalWrite(PIN_RELAY_1, RELAY_ON);
  delay(2500);
  digitalWrite(PIN_RELAY_1, RELAY_OFF);

  show("Both off", "pausing...");
  delay(1500);

  show("Channel 2", "Palms > Salic ON");
  digitalWrite(PIN_RELAY_2, RELAY_ON);
  delay(2500);
  digitalWrite(PIN_RELAY_2, RELAY_OFF);

  show("Both off", "pausing...");
  delay(1500);
}
