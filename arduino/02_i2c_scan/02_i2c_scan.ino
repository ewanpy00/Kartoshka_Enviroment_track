/* Liwa Farms — I2C bus scanner. Lists every device answering on A4/A5. */
#include <Wire.h>

void setup() {
  Serial.begin(115200);
  Wire.begin();
  delay(800);
  Serial.println(F("I2C scan starting"));
}

void loop() {
  uint8_t found = 0;
  for (uint8_t addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      Serial.print(F("FOUND device at 0x"));
      if (addr < 16) Serial.print('0');
      Serial.println(addr, HEX);
      found++;
    }
  }
  if (found == 0) Serial.println(F("NOTHING on the bus - check SDA/SCL/VCC/GND"));
  else { Serial.print(F("total: ")); Serial.println(found); }
  delay(3000);
}
