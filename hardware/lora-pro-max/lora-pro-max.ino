#include <SPI.h>
#include <MFRC522.h>
#include <esp_now.h>
#include <WiFi.h>
#include <ESPAsyncWebServer.h>
#include <AsyncTCP.h>
#include <ArduinoJson.h>
#include "HX711.h"
#include <LoRa.h>  // Include LoRa library

// // RFID Reader Pins
// #define RST_PIN 27
// #define SS_PIN 5

// LoRa module pins
#define LORA_SS 5        // GPIO5 -- SX1278's CS
#define LORA_RST 14      // GPIO14 -- SX1278's RESET
#define LORA_DIO0 26     // GPIO26 -- SX1278's IRQ(Interrupt Request)

//loadCell

HX711 scale;
// #define calibration_factor 1980.0
float calibration_factor=1980.0;
#define LOADCELL_DOUT_PIN 16
#define LOADCELL_SCK_PIN 4

// // Global Variables
// MFRC522 mfrc522(SS_PIN, RST_PIN); // RFID instance
uint8_t broadcastAddress[]={0x40, 0x91, 0x51, 0xFB, 0xE3, 0xA4}; // Will store MAC address read from RFID
// bool macAddressRead = false; // Flag to indicate if MAC address has been read
bool macAddressRead = true; // Flag to indicate if MAC address has been read

// ESP-NOW and Web Server Variables
AsyncWebServer server(80);
AsyncWebSocket ws("/ws");
String recv_jsondata;
String send_jsondata;
String status_jsondata;
DynamicJsonDocument doc(1024);
DynamicJsonDocument status(1024);
DynamicJsonDocument espNowReceivedData(1024);
bool dataReceived = false;

// Function declarations
void OnDataSent(const uint8_t * mac_addr, esp_now_send_status_t status);
void OnDataRecv(const uint8_t * mac,
    const uint8_t * incomingData, int len);
// Declare the handling function for the POST request
void handleMyPage(AsyncWebServerRequest * request);

// Define the callback function
void parseRequestBody(AsyncWebServerRequest * req, uint8_t * data, size_t len, size_t index, size_t total);

// Define the callback function
void parseCaliberationBody(AsyncWebServerRequest * req, uint8_t * data, size_t len, size_t index, size_t total);

void setupWebServer();

void setup() {
    Serial.begin(115200);
    SPI.begin();
    // mfrc522.PCD_Init();
    Serial.println(F("Starting device..."));

    LoRa.setPins(LORA_SS, LORA_RST, LORA_DIO0);
    while (!LoRa.begin(433E6)) {
        Serial.println("Starting LoRa failed, retrying...");
        delay(2000);  // Wait for 2 seconds before retrying
    }
    Serial.println("LoRa initialized successfully");

    // Setup ESP-NOW
    WiFi.mode(WIFI_STA);
    if (esp_now_init() != ESP_OK) {
        Serial.println("Error initializing ESP-NOW");
        return;
    }
    esp_now_register_recv_cb(OnDataRecv);
    esp_now_register_send_cb(OnDataSent);

    //laodcell
    // Load cell sensor initialization
    scale.begin(LOADCELL_DOUT_PIN, LOADCELL_SCK_PIN);
    scale.set_scale(calibration_factor);
    scale.tare();

    // Setup Web Server
    setupWebServer();
}

void loop() {

    float weight = scale.get_units();

    // RFID reading part
    // if (!macAddressRead) {
    //     if (mfrc522.PICC_IsNewCardPresent() && mfrc522.PICC_ReadCardSerial()) {
    //         Serial.println(F("Card Detected:"));
    //         mfrc522.PICC_DumpDetailsToSerial( & (mfrc522.uid));

    //         byte buffer[18];
    //         byte len = 18;
    //         MFRC522::MIFARE_Key key;
    //         for (byte i = 0; i < 6; i++) key.keyByte[i] = 0xFF;

    //         MFRC522::StatusCode status = mfrc522.PCD_Authenticate(MFRC522::PICC_CMD_MF_AUTH_KEY_A, 1, & key, & (mfrc522.uid));
    //         if (status == MFRC522::STATUS_OK) {
    //             status = mfrc522.MIFARE_Read(1, buffer, & len);
    //             if (status == MFRC522::STATUS_OK) {
    //                 memcpy(broadcastAddress, buffer, 6); // Copy the MAC address
    //                 macAddressRead = true;

    //                 // Add peer with dynamic MAC address
    //                 esp_now_peer_info_t peerInfo;
    //                 memset( & peerInfo, 0, sizeof(peerInfo));
    //                 memcpy(peerInfo.peer_addr, broadcastAddress, 6);
    //                 peerInfo.channel = 0;
    //                 peerInfo.encrypt = false;
    //                 esp_now_add_peer( & peerInfo);

    //                 Serial.print(F("Dynamic MAC Address Set: { "));
    //                 for (int i = 0; i < 6; ++i) {
    //                     Serial.print("0x");
    //                     if (broadcastAddress[i] < 0x10) Serial.print("0");
    //                     Serial.print(broadcastAddress[i], HEX);
    //                     if (i < 5) Serial.print(", ");
    //                 }
    //                 Serial.println(" }");
    //             }
    //         }
    //         mfrc522.PICC_HaltA();
    //         mfrc522.PCD_StopCrypto1();
    //     }
    // } else {

    //     status.clear();
    //     // Normal ESP-NOW loop
    //     // ESP-NOW sending data
    //     status["connection_status"] = "active";
    //     // Clear existing content before serializing new data
    //     send_jsondata.clear();
    //     serializeJson(status, send_jsondata);
    //     esp_now_send(broadcastAddress, (uint8_t * ) send_jsondata.c_str(), send_jsondata.length());
    //     Serial.println(send_jsondata);
    //     delay(1000);
    // }

    // Add peer with dynamic MAC address
      esp_now_peer_info_t peerInfo;
      memset( & peerInfo, 0, sizeof(peerInfo));
      memcpy(peerInfo.peer_addr, broadcastAddress, 6);
      peerInfo.channel = 0;
      peerInfo.encrypt = false;
      esp_now_add_peer( & peerInfo);


     status.clear();
        // Normal ESP-NOW loop
        // ESP-NOW sending data
        status["connection_status"] = "active";
        // Clear existing content before serializing new data
        send_jsondata.clear();
        serializeJson(status, send_jsondata);
        esp_now_send(broadcastAddress, (uint8_t * ) send_jsondata.c_str(), send_jsondata.length());
        Serial.println(send_jsondata);
        delay(100);

    doc["status"] = "active";
    doc["bucket_load"] = weight;
    // Clear existing content before serializing new data
    send_jsondata.clear();
    serializeJson(doc, send_jsondata);
    ws.textAll(send_jsondata);
    delay(100);
}

// POST REQUEST KA MAAL
void handleMyPage(AsyncWebServerRequest * request) {

    request -> send(200, "text/html", "");
}

void parseRequestBody(AsyncWebServerRequest * req, uint8_t * data, size_t len, size_t index, size_t total) {
    DynamicJsonDocument bodyJSON(1024);
    deserializeJson(bodyJSON, data, len);

    // Convert the JSON document to a string
    String jsonString;
    serializeJson(bodyJSON, jsonString);

    // Print the JSON string to the Serial Monitor
    Serial.println("Received JSON:");
    Serial.println(jsonString);

    // Send the response to the client
    req -> send(201);

    // Send data through LoRa
    LoRa.beginPacket();
    LoRa.print(jsonString);
    LoRa.endPacket();
}

void parseCaliberationBody(AsyncWebServerRequest* req, uint8_t* data, size_t len, size_t index, size_t total) {
  DynamicJsonDocument bodyJSON(1024);
  deserializeJson(bodyJSON, data, len);

  // Convert the JSON document to a string
  String jsonString;
  serializeJson(bodyJSON, jsonString);

  calibration_factor = bodyJSON["calibration_factor"];

  // Send the response to the client
  req->send(201);
}

void setupWebServer() {

    WiFi.softAP("SHOVEL-123-AP", "12345678");

    server.addHandler( & ws);
    server.on("/resetMacAddress", HTTP_POST, [](AsyncWebServerRequest * request) {

        status["connection_status"] = "inactive";
        // Clear existing content before serializing new data
        status_jsondata.clear();
        serializeJson(status, status_jsondata);
        esp_now_send(broadcastAddress, (uint8_t * ) status_jsondata.c_str(), status_jsondata.length());

        // Reset the flag indicating MAC address has been read
        // macAddressRead = false;

        // Clear the broadcast address
        // memset(broadcastAddress, 0, sizeof(broadcastAddress));

        // Remove the existing peer
        // esp_now_del_peer(broadcastAddress);

        // Respond to the client with a success message
        request -> send(200, "text/plain", "MAC address and broadcast address reset successful");
    });

    server.on("/sendData", HTTP_POST, handleMyPage, nullptr, parseRequestBody);

    server.on("/caliberateShovel", HTTP_POST, handleMyPage, nullptr, parseCaliberationBody);  
   DefaultHeaders::Instance().addHeader("Access-Control-Allow-Origin", "*");
  DefaultHeaders::Instance().addHeader("Access-Control-Allow-Methods", "GET, POST, PUT");
  DefaultHeaders::Instance().addHeader("Access-Control-Allow-Headers", "*");
  
    server.begin();


}

void OnDataSent(const uint8_t * mac_addr, esp_now_send_status_t status) {
    Serial.print("\r\nLast Packet Send Status:\t");
    Serial.println(status == ESP_NOW_SEND_SUCCESS ? "Delivery Success" : "Delivery Fail");
}
void OnDataRecv(const uint8_t * mac,
    const uint8_t * incomingData, int len) {
    char buff[len + 1];
    memcpy(buff, incomingData, len);
    buff[len] = '\0';

    Serial.print("Received Raw Data: ");
    Serial.println(buff);

    // Check if the received data is from the expected MAC address (dumper's MAC address)
    if (memcmp(mac, broadcastAddress, 6) == 0) {
        espNowReceivedData.clear(); // Reset the DynamicJsonDocument
        DeserializationError error = deserializeJson(espNowReceivedData, buff);
        if (!error) {
            dataReceived = true;
            String json;
            serializeJson(espNowReceivedData, json);
            ws.textAll(json); // Send JSON data over WebSocket
            Serial.println("Sending data over WebSocket: " + json);
        } else {
            Serial.print(F("deserializeJson() failed: "));
            Serial.println(error.c_str());
        }
    } else {
        Serial.println("Received data from an unexpected MAC address");
    }
    }