void setup() {
  Serial.begin(115200);
  pinMode(9, OUTPUT);
}

void loop() {
  int knobValue = analogRead(A0);
  int totalMinutes = map(knobValue, 0, 1023, 0, 1439);

  int hours = totalMinutes / 60;
  int minutes = totalMinutes % 60;

  if (hours < 10) Serial.print("0");
  Serial.print(hours);
  Serial.print(":");
  if (minutes < 10) Serial.print("0");
  Serial.println(minutes);

  delay(100);

  int brightness = 0;

  if (totalMinutes >= 360 && totalMinutes <= 720) {
    brightness = map(totalMinutes, 360, 720, 0, 255);
  } else if (totalMinutes > 720 && totalMinutes <= 1200) {
    brightness = map(totalMinutes, 720, 1200, 255, 0);
  }

  analogWrite(9, brightness);
}