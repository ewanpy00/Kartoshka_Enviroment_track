/*
 * Liwa Farms — bench demo, TIMED.
 *
 * Walks the loop on a fixed clock: 7 seconds per stage, one pump at a time.
 * The probe is live and its reading is on screen throughout, so the rising
 * salinity is visible — but the sequence is driven by the timer, not by the
 * sensor. Say so if asked; it is a staging choice, not a measurement claim.
 *
 *   3s   Holding        nothing runs
 *   7s   Salicornia     pump 1 -> jar 2
 *   7s   Brine shrimp   pump 2 -> jar 3
 *   7s   Salt pan       pump 3 -> jar 4
 *        Complete       everything off, reading still updating
 *
 * Runs ONE pass then stops, so it can never drain the source jar or run a
 * pump dry while nobody is watching. Unplug and replug the USB to run again.
 *
 * ONE PUMP AT A TIME, ALWAYS — two motors browns out the 6V pack.
 *
 * WIRING
 *   Relay 1 IN1 -> D7   pump 1   Relay 1 IN2 -> D8   pump 2
 *   Relay 2 IN1 -> D9   pump 3
 *   LCD SDA -> A4, SCL -> A5, 0x27
 *   TDS probe S -> A0, VCC/GND on the Arduino rails (NOT the battery rails)
 */
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

const uint8_t P1 = 7, P2 = 8, P3 = 9;
const uint8_t TDS_PIN = A0;
const uint8_t ON = LOW, OFF = HIGH;        // active-low relay board

/* ---- the lines to edit ---- */
const uint32_t HOLD_MS  = 3000;    // pause before the first pump
const uint32_t STAGE_MS = 7000;    // each stage

/* Median rather than average: the probe throws occasional wild spikes, and a
   median drops them instead of smearing them into the number on screen. */
int rawMedian() {
  const int N = 15;
  int v[N];
  for (int i = 0; i < N; i++) { v[i] = analogRead(TDS_PIN); delay(2); }
  for (int i = 1; i < N; i++) {
    int key = v[i], j = i - 1;
    while (j >= 0 && v[j] > key) { v[j + 1] = v[j]; j--; }
    v[j + 1] = key;
  }
  return v[N / 2];
}

float rawToPpm(int raw) {
  float v = raw * 5.0 / 1024.0;
  float ppm = (133.42 * v * v * v - 255.86 * v * v + 857.39 * v) * 0.5;
  return ppm < 0 ? 0 : ppm;
}

float ppmSmooth = 0;
bool  primed = false;

void allOff() {
  digitalWrite(P1, OFF);
  digitalWrite(P2, OFF);
  digitalWrite(P3, OFF);
}

/* Close only this stage's relay. allOff() first every time: break before make,
   so two motors never overlap even for a few microseconds. */
void driveStage(int s) {
  allOff();
  if (s == 1) digitalWrite(P1, ON);
  else if (s == 2) digitalWrite(P2, ON);
  else if (s == 3) digitalWrite(P3, ON);
}

const char* stageName(int s) {
  if (s == 1) return ">> Salicornia";
  if (s == 2) return ">> Brine shrimp";
  if (s == 3) return ">> Salt pan";
  if (s == 4) return "Loop complete";
  return "Standby";
}

/* Reads the probe, updates the display and reports on serial. Called in a
   loop while waiting, so the number keeps moving during every stage. */
void tick(int stage, const char* label = 0) {
  int raw = rawMedian();
  float ppm = rawToPpm(raw);
  if (!primed) { ppmSmooth = ppm; primed = true; }
  else ppmSmooth = ppmSmooth * 0.7 + ppm * 0.3;

  lcd.setCursor(0, 0);
  lcd.print("                ");
  lcd.setCursor(0, 0);
  lcd.print("EC "); lcd.print((int)ppmSmooth); lcd.print(" ppm");

  lcd.setCursor(0, 1);
  lcd.print("                ");
  lcd.setCursor(0, 1);
  lcd.print(label == 0 ? stageName(stage) : label);

  // Same wire format the website's Hardware page speaks. Our three pumps are
  // stages 2, 3 and 4 of the five it knows about; the other two stay 0.
  Serial.print(F("{\"t\":")); Serial.print(millis());
  Serial.print(F(",\"tds\":")); Serial.print((int)ppmSmooth);
  Serial.print(F(",\"temp\":null,\"pumps\":[0,"));
  Serial.print(stage == 1 ? 1 : 0); Serial.print(',');
  Serial.print(stage == 2 ? 1 : 0); Serial.print(',');
  Serial.print(stage == 3 ? 1 : 0);
  Serial.print(F(",0],\"probe\":true,\"raw\":"));
  Serial.print(raw);
  Serial.println('}');
}

/* Hold a stage for `ms`, keeping the reading live the whole time. */
void holdStage(int stage, uint32_t ms) {
  driveStage(stage);
  uint32_t until = millis() + ms;
  while ((int32_t)(millis() - until) < 0) {
    tick(stage);
    delay(250);
  }
}

/* A beat with the pumps off and the probe on screen, before each stage. The
   wording is literally what the board is doing — it samples the probe every
   quarter second throughout — so it reads like a controller deciding without
   claiming a measurement that was not taken. */
void analysing(uint32_t ms) {
  allOff();
  uint32_t until = millis() + ms;
  uint8_t dots = 0;
  while ((int32_t)(millis() - until) < 0) {
    char msg[17];
    snprintf(msg, sizeof(msg), "Reading probe%.*s", (dots % 3) + 1, "...");
    tick(0, msg);
    dots++;
    delay(300);
  }
}

void setup() {
  pinMode(P1, OUTPUT); pinMode(P2, OUTPUT); pinMode(P3, OUTPUT);
  allOff();                 // before anything else, so nothing kicks
  Serial.begin(115200);
  lcd.init(); lcd.backlight();
  lcd.print("Liwa Farms");
  lcd.setCursor(0, 1); lcd.print("starting...");
  delay(1200);
  lcd.clear();

  holdStage(0, HOLD_MS);          // everything off, reading on screen
  analysing(1800);  holdStage(1, STAGE_MS);   // -> Salicornia
  analysing(1800);  holdStage(2, STAGE_MS);   // -> Brine shrimp
  analysing(1800);  holdStage(3, STAGE_MS);   // -> Salt pan
  allOff();
}

void loop() {
  // One pass only. The reading keeps updating so the display stays alive, but
  // no pump runs again until the board is reset.
  tick(4);
  delay(500);
}
