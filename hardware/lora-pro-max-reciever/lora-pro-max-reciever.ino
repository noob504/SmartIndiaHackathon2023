#include <SPI.h>
#include <LoRa.h>
#include <esp_now.h>
#include <WiFi.h>
#include <ESPAsyncWebServer.h>
#include <SPIFFS.h>
#include <ArduinoJson.h>
#include "HX711.h"
#include <WebSocketsServer.h>
#include <AsyncTCP.h>

// Define the LoRa module pins
#define SS 5        // GPIO5 -- SX1278's CS
#define RST 14      // GPIO14 -- SX1278's RESET
#define DIO0 26     // GPIO26 -- SX1278's IRQ(Interrupt Request)


AsyncWebServer server(80);
AsyncWebSocket ws("/ws");
void setup() {
  Serial.begin(9600);
  while (!Serial);

  Serial.println("LoRa Receiver");

  // Setup LoRa transceiver module
  LoRa.setPins(SS, RST, DIO0);

  // Attempt to start LoRa module
  if (!LoRa.begin(433E6)) {
    Serial.println("Starting LoRa failed!");
    while (1);
  }
   WiFi.softAP("CONTROL_ROOM-AP", "12345678");
  server.addHandler(&ws);
  server.begin();
}

void loop() {
  // Try to parse packet
  int packetSize = LoRa.parsePacket();
  if (packetSize) {
    // Received a packet
    Serial.print("Received packet '");

    // Read packet
    while (LoRa.available()) {
      String LoRaData = LoRa.readString();
      Serial.print(LoRaData);
      ws.textAll(LoRaData);

      delay(5000);
    }

    // Print RSSI of packet
    Serial.print("' with RSSI ");
    Serial.println(LoRa.packetRssi());
  }
}