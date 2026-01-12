#include <Arduino.h>
#include <WiFi.h>
#include <ESPAsyncWebServer.h>
#include <AsyncTCP.h>
#include "driver/twai.h"
#include <ArduinoJson.h>
#include "LittleFS.h"
#include <map>

// --- ALTERAÇÃO: Includes da Versão Async ---
#include <DNSServer.h>
#include <ESPAsyncWiFiManager.h>
// ------------------------------------------

// --- CONFIGURAÇÕES ---
#include "config.h" 
#include "ota_updater/ota_updater.h" 

// --- ESTRUTURAS DE DADOS ---
struct CanData {
  uint8_t len;
  uint8_t data[8];
  bool updated; 
};

// Mapa de DADOS (Valores em Tempo Real)
std::map<uint32_t, CanData> canCache;

// Mapa de METADADOS 
std::map<uint32_t, String> canMeta; 

SemaphoreHandle_t xMutex; 
AsyncWebServer server(80);
AsyncWebSocket ws("/ws");
DNSServer dns; // Necessário para o Portal Captivo Async

const char* LABELS_FILE = "/labels.json";

// --- SISTEMA DE ARQUIVOS (PERSISTÊNCIA) ---
void loadLabels() {
  if (!LittleFS.exists(LABELS_FILE)) return;
  File file = LittleFS.open(LABELS_FILE, "r");
  if (!file) return;

  DynamicJsonDocument doc(20480); 
  DeserializationError error = deserializeJson(doc, file);
  
  if (!error) {
    JsonObject root = doc.as<JsonObject>();
    for (JsonPair kv : root) {
      uint32_t id = strtoul(kv.key().c_str(), NULL, 10);
      String jsonVal;
      serializeJson(kv.value(), jsonVal);
      canMeta[id] = jsonVal;
    }
    Serial.println("Metadados (DBC) carregados.");
  }
  file.close();
}

void saveLabel(uint32_t id, JsonObject metaObj) {
  xSemaphoreTake(xMutex, portMAX_DELAY);
  
  String jsonVal;
  serializeJson(metaObj, jsonVal);
  canMeta[id] = jsonVal;
  
  xSemaphoreGive(xMutex);

  File rFile = LittleFS.open(LABELS_FILE, "r");
  DynamicJsonDocument doc(20480);
  if(rFile) {
      deserializeJson(doc, rFile);
      rFile.close();
  }
  
  doc[String(id)] = metaObj;
  
  File wFile = LittleFS.open(LABELS_FILE, "w");
  if (wFile) {
    serializeJson(doc, wFile);
    wFile.close();
  }
}

// --- WEBSOCKET EVENTOS ---
void onWsEvent(AsyncWebSocket *server, AsyncWebSocketClient *client, AwsEventType type, void *arg, uint8_t *data, size_t len) {
  if (type == WS_EVT_DATA) {
    AwsFrameInfo *info = (AwsFrameInfo*)arg;
    if (info->final && info->index == 0 && info->len == len && info->opcode == WS_TEXT) {
      DynamicJsonDocument doc(4096);
      deserializeJson(doc, data);
      
      if (doc["type"] == "save_label") {
        uint32_t id = doc["id"];
        JsonObject meta = doc["meta"];
        saveLabel(id, meta);
      }
    }
  }
}

// --- TAREFA CAN (CORE 0 - SNIFFER) ---
void TaskCAN(void *pvParameters) {
  twai_general_config_t g_config = TWAI_GENERAL_CONFIG_DEFAULT((gpio_num_t)CAN_TX_PIN, (gpio_num_t)CAN_RX_PIN, TWAI_MODE_LISTEN_ONLY);
  twai_timing_config_t t_config = TWAI_TIMING_CONFIG_500KBITS();
  twai_filter_config_t f_config = TWAI_FILTER_CONFIG_ACCEPT_ALL();

  twai_driver_install(&g_config, &t_config, &f_config);
  twai_start();

  twai_message_t message;
  
  for(;;) {
    while (twai_receive(&message, 0) == ESP_OK) {
      if (xSemaphoreTake(xMutex, 10) == pdTRUE) {
        CanData &entry = canCache[message.identifier];
        entry.len = message.data_length_code;
        memcpy(entry.data, message.data, 8);
        entry.updated = true; 
        xSemaphoreGive(xMutex);
      }
    }
    vTaskDelay(1); 
  }
}

// --- SETUP ---
void setup() {
  Serial.begin(115200);
  xMutex = xSemaphoreCreateMutex();

  if(!LittleFS.begin(true)){ Serial.println("Erro LittleFS"); return; }
  loadLabels();

  // --- WiFi Async Manager ---
  // Passamos o ponteiro do servidor e do DNS que criamos lá em cima
  AsyncWiFiManager wm(&server, &dns);
  
  // Se precisar resetar para testes:
  // wm.resetSettings();

  // Timeout caso o usuario não conecte
  wm.setConfigPortalTimeout(180); 

  // Tenta conectar ou cria o AP "CANPeek-Config"
  bool res = wm.autoConnect("CANPeek-Config");

  if(!res) {
      Serial.println("Falha ao conectar ou timeout expirou");
      ESP.restart();
  }

  Serial.println("");
  Serial.println("Conectado na Rede Local!");
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());
  
  ota_updater::setupOTA();

  ws.onEvent(onWsEvent);
  server.addHandler(&ws);
  server.serveStatic("/", LittleFS, "/").setDefaultFile("index.html");
  server.begin();

  xTaskCreatePinnedToCore(TaskCAN, "TaskCAN", 4096, NULL, 1, NULL, 0);
}

// --- LOOP (CORE 1 - ENVIO WIFI) ---
unsigned long lastSendTime = 0;
const int SEND_INTERVAL = 50; 

void loop() {
  ota_updater::handleOTA();
  ws.cleanupClients();

  if (millis() - lastSendTime > SEND_INTERVAL) {
    lastSendTime = millis();

    if (ws.count() > 0) {
      DynamicJsonDocument doc(16384); 
      JsonArray arr = doc.to<JsonArray>();
      bool hasUpdates = false;

      if (xSemaphoreTake(xMutex, 10) == pdTRUE) {
        for (auto &kv : canCache) {
          if (kv.second.updated) {
            JsonObject frame = arr.createNestedObject();
            frame["id"] = kv.first;
            JsonArray dataArr = frame.createNestedArray("d");
            for(int i=0; i<kv.second.len; i++) dataArr.add(kv.second.data[i]);
            
            if (canMeta.count(kv.first)) {
               frame["m"] = serialized(canMeta[kv.first]);
            }

            kv.second.updated = false; 
            hasUpdates = true;
          }
        }
        xSemaphoreGive(xMutex);
      }

      if (hasUpdates) {
        String output;
        serializeJson(arr, output);
        ws.textAll(output);
      }
    }
  }
}