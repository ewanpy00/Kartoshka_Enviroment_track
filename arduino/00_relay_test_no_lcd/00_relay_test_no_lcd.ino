/*
 * Liwa Farms — Test 0: relays only, NO LIBRARIES NEEDED
 *
 * Use this if the LCD library is not installed yet. It proves the relay
 * wiring on its own, which is the part that matters. The LCD can come later.
 *
 * WIRING (Arduino Uno)
 *   Relay GND -> GND   VCC -> 5V   IN1 -> D7   IN2 -> D8
 *   (LCD does not need to be connected for this sketch)
 *
 * This module is ACTIVE LOW: LOW = relay ON, HIGH = relay OFF.
 *
 * WHAT YOU SHOULD SEE AND HEAR
 *   - a click roughly every 2.5 seconds, alternating between the two channels
 *   - the module's channel LED lighting for whichever one is on
 *   - matching text in Tools > Serial Monitor at 115200 baud
 */

const uint8_t PIN_RELAY_1 = 7;   // Well -> Palms
const uint8_t PIN_RELAY_2 = 8;   // Palms -> Salicornia

const uint8_t RELAY_ON  = LOW;   // active-low board
const uint8_t RELAY_OFF = HIGH;

void setup() {
  // Relays OFF first, so nothing clicks on power-up.
  pinMode(PIN_RELAY_1, OUTPUT);
  pinMode(PIN_RELAY_2, OUTPUT);
  digitalWrite(PIN_RELAY_1, RELAY_OFF);
  digitalWrite(PIN_RELAY_2, RELAY_OFF);

  Serial.begin(115200);
  delay(500);
  Serial.println(F("Liwa Farms - relay test (no LCD)"));
  Serial.println(F("Expect a click every 2.5s, alternating."));
}

void loop() {
  Serial.println(F("CH1 ON  - Well > Palms"));
  digitalWrite(PIN_RELAY_1, RELAY_ON);
  delay(2500);
  digitalWrite(PIN_RELAY_1, RELAY_OFF);
  Serial.println(F("CH1 off"));
  delay(1500);

  Serial.println(F("CH2 ON  - Palms > Salicornia"));
  digitalWrite(PIN_RELAY_2, RELAY_ON);
  delay(2500);
  digitalWrite(PIN_RELAY_2, RELAY_OFF);
  Serial.println(F("CH2 off"));
  delay(1500);
}
