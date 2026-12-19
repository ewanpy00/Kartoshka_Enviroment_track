/*
 * Liwa Farms — bench demo, 3 pumps.
 *
 * One jar of water with the probe in it. Every time the salinity RISES by a
 * step, the controller moves the water on to the next stage that can use it.
 *
 *   at rest        nothing runs          "Holding"
 *   +1 step        pump 1 -> jar 2       Salicornia
 *   +2 steps       pump 2 -> jar 3       Brine shrimp
 *   +3 steps       pump 3 -> jar 4       Salt pan
 *
 * It watches the CHANGE, not the absolute number. On boot it takes whatever
 * the jar currently reads as its baseline, so it does not matter what the tap
 * water reads that day, and one dose of salt advances exactly one stage no
 * matter how heavy the dose. Three doses, three stages.
 *
 * Diluting it back down steps backwards the same way, so the demo can be rerun
 * without touching the laptop.
 *
 * ONE PUMP AT A TIME, ALWAYS. Everything shares one 6V battery pack, and two
 * motors at once browns it out.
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

/* ---- the one line to edit ---- */
const int STEP_PPM = 200;   // rise needed to advance one stage

/* Salt takes a few seconds to dissolve and mix, so the reading climbs rather
   than jumping. Without a settling pause, one heavy pour would cross the step
   three times on its way up and run straight to the salt pan. After each
   advance the controller waits for the jar to go quiet, then re-anchors —
   so one dose is always exactly one stage, however much you put in. */
const int      STABLE_PPM = 50;     // floor for "not moving any more"
const float    STABLE_FRAC = 0.08;  // ...and 8% of the reading, whichever is more
const uint32_t STABLE_MS  = 2500;   // ...held for this long

/* The probe's noise grows with the reading, so a fixed tolerance that works in
   tap water is far too tight at 1200 ppm — it never looks "settled" and the
   controller never re-arms. This is the backstop: however jumpy the signal,
   the next dose is always accepted after this long. */
const uint32_t REARM_MAX_MS = 9000;

/* These pumps shift roughly 1.5 litres a minute, which would empty the source
   jar in well under a minute and leave them running dry — the failure that
   killed the first two. So the active stage pulses instead of running flat
   out: long enough to see water arrive, short enough that the jar lasts the
   whole pitch. */
const uint32_t PUMP_ON_MS  = 2000;
const uint32_t PUMP_OFF_MS = 10000;

const uint8_t LAST_STAGE = 3;

/* The probe is electrically noisy — single reads swung 46-145 ppm in still
   tap water. A median throws out the spikes that an average would smear in,
   which matters here because a spike would look like a dose of salt. */
int rawMedian() {
  const int N = 25;
  int v[N];
  for (int i = 0; i < N; i++) { v[i] = analogRead(TDS_PIN); delay(2); }
  for (int i = 1; i < N; i++) {           // insertion sort, N is tiny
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
float anchor    = 0;        // reading the current stage was armed at
int   stage     = 0;        // 0 idle, 1 plants, 2 shrimp, 3 salt

bool     armed     = true;  // false while the jar is still moving
float    settleRef = 0;     // last reading we considered "moving"
uint32_t settleAt  = 0;     // when it last moved

bool     pumpOn    = false; // where we are in the pulse
uint32_t pulseAt   = 0;
uint32_t disarmedAt = 0;    // when the last stage change happened

void allOff() {
  digitalWrite(P1, OFF);
  digitalWrite(P2, OFF);
  digitalWrite(P3, OFF);
}

/* Close only the relay for the stage we are on, and only when the pulse says
   so. allOff() first every time: break before make, never two motors at once. */
void driveStage(int s, bool on) {
  allOff();
  if (!on) return;
  if (s == 1) digitalWrite(P1, ON);
  else if (s == 2) digitalWrite(P2, ON);
  else if (s == 3) digitalWrite(P3, ON);
}

void enterStage(int s) {
  pumpOn = true;            // a stage change always starts with a visible pulse
  pulseAt = millis();
  driveStage(s, true);
}

const char* stageName(int s) {
  if (s == 1) return "Salicornia";
  if (s == 2) return "Brine shrimp";
  if (s == 3) return "Salt pan";
  return "Holding";
}

void setup() {
  pinMode(P1, OUTPUT); pinMode(P2, OUTPUT); pinMode(P3, OUTPUT);
  allOff();                 // before anything else, so nothing kicks
  Serial.begin(115200);
  lcd.init(); lcd.backlight();

  lcd.print("Liwa Farms");
  lcd.setCursor(0, 1); lcd.print("calibrating...");

  // Settle on the jar as it is now. Throw the first few reads away: the probe
  // drifts for a second or two after power-up.
  for (int i = 0; i < 4; i++) rawMedian();
  float sum = 0;
  for (int i = 0; i < 6; i++) sum += rawToPpm(rawMedian());
  ppmSmooth = anchor = settleRef = sum / 6.0;
  settleAt = millis();

  lcd.clear();
  lcd.print("Base ");
  lcd.print((int)anchor); lcd.print(" ppm");
  lcd.setCursor(0, 1); lcd.print("Holding");
  delay(1500);
}

void loop() {
  int raw = rawMedian();
  ppmSmooth = ppmSmooth * 0.7 + rawToPpm(raw) * 0.3;

  // Has the jar stopped moving? Any meaningful change restarts the clock.
  // Tolerance scales with the reading because so does the probe's noise.
  float tol = max((float)STABLE_PPM, ppmSmooth * STABLE_FRAC);
  if (fabs(ppmSmooth - settleRef) > tol) {
    settleRef = ppmSmooth;
    settleAt = millis();
  }
  bool settled = (millis() - settleAt) >= STABLE_MS;

  if (armed) {
    // One step per dose, however big. Disarming here is what stops a heavy
    // pour from crossing the step repeatedly as it dissolves.
    if (stage < LAST_STAGE && ppmSmooth >= anchor + STEP_PPM) {
      stage++; armed = false; disarmedAt = millis(); enterStage(stage);
    } else if (stage > 0 && ppmSmooth <= anchor - STEP_PPM) {
      stage--; armed = false; disarmedAt = millis(); enterStage(stage);
    }
  } else if (settled || millis() - disarmedAt >= REARM_MAX_MS) {
    // Quiet again -- or we have waited long enough that a noisy probe must not
    // be allowed to block the demo. Take the current level as the new baseline.
    anchor = ppmSmooth;
    settleRef = ppmSmooth;
    armed = true;
  }

  // Pulse the active stage. Stage 0 holds everything off.
  if (stage == 0) {
    if (pumpOn) { pumpOn = false; allOff(); }
  } else {
    uint32_t span = pumpOn ? PUMP_ON_MS : PUMP_OFF_MS;
    if (millis() - pulseAt >= span) {
      pumpOn = !pumpOn;
      pulseAt = millis();
      driveStage(stage, pumpOn);
    }
  }

  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print((int)ppmSmooth); lcd.print(" ppm ");
  lcd.print('+'); lcd.print((int)(ppmSmooth - anchor));
  lcd.setCursor(0, 1);
  lcd.print(stageName(stage));
  if (!armed) { lcd.setCursor(14, 1); lcd.print(".."); }   // still settling

  // Same wire format the website's Hardware page speaks. Our three pumps are
  // stages 2, 3 and 4 of the five it knows about; the other two stay 0.
  Serial.print(F("{\"t\":")); Serial.print(millis());
  Serial.print(F(",\"tds\":")); Serial.print((int)ppmSmooth);
  Serial.print(F(",\"temp\":null,\"pumps\":[0,"));
  Serial.print(pumpOn && stage == 1 ? 1 : 0); Serial.print(',');
  Serial.print(pumpOn && stage == 2 ? 1 : 0); Serial.print(',');
  Serial.print(pumpOn && stage == 3 ? 1 : 0);
  Serial.print(F(",0],\"probe\":true,\"raw\":"));
  Serial.print(raw);
  Serial.println('}');

  delay(700);
}
