#include <esp_now.h>
#include <WiFi.h>
#include <ESPAsyncWebServer.h>
#include <SPIFFS.h>
#include <ArduinoJson.h>
#include "HX711.h"
#include <WebSocketsServer.h>
#include <AsyncTCP.h>

// Global Variables for ESP-NOW
uint8_t broadcastAddress[] = {0x84, 0xCC, 0xA8, 0x7B, 0x8A, 0xA8}; // Destination ESP32's MAC Address
DynamicJsonDocument send_jsondata(1024);
DynamicJsonDocument send_jsondata_connection(1024);


HX711 scale;
// #define calibration_factor 505.0
float calibration_factor=505.0;
#define LOADCELL_DOUT_PIN 16
#define LOADCELL_SCK_PIN 4


AsyncWebServer server(80);
AsyncWebSocket ws("/ws");

// Declare the handling function for the POST request
void handleMyPage(AsyncWebServerRequest *request);

// Define the callback function
void parseCaliberationBody(AsyncWebServerRequest* req, uint8_t* data, size_t len, size_t index, size_t total);

// Function for Sending data (ESP-NOW)
void OnDataSent(const uint8_t *mac_addr, esp_now_send_status_t status)
{
  Serial.print("\r\nLast Packet Send Status:\t");
  send_jsondata_connection.clear();
  if(status == ESP_NOW_SEND_SUCCESS){
   send_jsondata_connection["connection_status"] = "active";
      String jsonConnectionStatus;
      serializeJson(send_jsondata_connection, jsonConnectionStatus);
      ws.textAll(jsonConnectionStatus);
  }
  else{
      send_jsondata_connection["connection_status"] = "inactive";
      String jsonConnectionStatus;
      serializeJson(send_jsondata_connection, jsonConnectionStatus);
      ws.textAll(jsonConnectionStatus);
  
  }

  
  Serial.println(status == ESP_NOW_SEND_SUCCESS ? "Delivery Success" : "Delivery Fail");
}

// Function for Receiving data (ESP-NOW)
void OnDataRecv(const uint8_t *mac, const uint8_t *incomingData, int len)
{
  char buff[len + 1];
  memcpy(buff, incomingData, len);
  buff[len] = '\0'; // Ensure null-termination

  Serial.print("Received Raw Data: ");
  Serial.println(buff); // Check the received data format

  // Process received JSON data if needed

  // Assuming you want to send the received data through WebSocket
  ws.textAll(buff);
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

void setup()
{
  pinMode(2, OUTPUT);
  digitalWrite(2, HIGH);
  delay(2000);
  digitalWrite(2, LOW);
  delay(2000);

  Serial.begin(115200);

  // Load cell sensor initialization
  scale.begin(LOADCELL_DOUT_PIN, LOADCELL_SCK_PIN);
  scale.set_scale(calibration_factor);
  scale.tare();

  // ESP-NOW Initialization
  WiFi.mode(WIFI_STA);
  if (esp_now_init() != ESP_OK)
  {
    Serial.println("Error initializing ESP-NOW");
    return;
  }

  esp_now_peer_info_t peerInfo;
  memset(&peerInfo, 0, sizeof(peerInfo));
  memcpy(peerInfo.peer_addr, broadcastAddress, 6);
  peerInfo.channel = 0;
  peerInfo.encrypt = false;

  if (esp_now_add_peer(&peerInfo) != ESP_OK)
  {
    Serial.println("Failed to add peer");
    return;
  }

  esp_now_register_recv_cb(OnDataRecv);
  esp_now_register_send_cb(OnDataSent);

  // Web Server Initialization
  WiFi.softAP("DUMPER-123-AP", "12345678");

  server.addHandler(&ws);

   // Define the handling function for the POST request
  server.on("/caliberateDumper", HTTP_POST, handleMyPage, nullptr, parseCaliberationBody);                        
 
  server.begin();

 

}

void handleMyPage(AsyncWebServerRequest * request) {

    request -> send(200, "text/html", "");
}
void loop()
{
  // Read load cell sensor data
  float weight = scale.get_units();

  // Clear send_jsondata before appending new values
  send_jsondata.clear();

  // Add sensor data to the dynamic JSON object
  send_jsondata["dumper_id"] = "#DUMP123";
    send_jsondata["dumper_operator_id"] = "#DuOp12";
  send_jsondata["status"] = "active";
  send_jsondata["sensor_data"] = weight;

  // Serialize JSON to a string
  String jsonStringSensor;
  serializeJson(send_jsondata, jsonStringSensor);


  // Send data using ESP-NOW
  esp_now_send(broadcastAddress, (uint8_t *)jsonStringSensor.c_str(), jsonStringSensor.length());
  Serial.println(jsonStringSensor);
  ws.textAll(jsonStringSensor);        // Send existing jsonString via WebSocket
  
  delay(100);
  
}