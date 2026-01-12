#include "ota_updater.h"
#include "../config.h"
#include <ArduinoOTA.h>
#include <WiFi.h>

namespace ota_updater {

    void setupOTA() {
        // Configura o hostname
        ArduinoOTA.setHostname(MDNS_HOSTNAME);

        // Callbacks
        ArduinoOTA.onStart([]() {
            String type;
            if (ArduinoOTA.getCommand() == U_FLASH) {
                type = "sketch";
            } else { // U_SPIFFS / U_LITTLEFS
                type = "filesystem";
            }
            Serial.println("\n[OTA] Iniciando update de " + type);
            // IMPORTANTE: Em projetos CAN, é boa prática parar o driver durante o update
            // para evitar interrupções que corrompam a gravação flash
        });

        ArduinoOTA.onEnd([]() {
            Serial.println("\n[OTA] Concluído! Reiniciando...");
        });

        ArduinoOTA.onProgress([](unsigned int progress, unsigned int total) {
            Serial.printf("[OTA] Progresso: %u%%\r", (progress / (total / 100)));
        });

        ArduinoOTA.onError([](ota_error_t error) {
            Serial.printf("[ERRO OTA] [%u]: ", error);
            if (error == OTA_AUTH_ERROR) Serial.println("Falha na autenticação");
            else if (error == OTA_BEGIN_ERROR) Serial.println("Falha ao iniciar");
            else if (error == OTA_CONNECT_ERROR) Serial.println("Falha na conexão");
            else if (error == OTA_RECEIVE_ERROR) Serial.println("Falha ao receber");
            else if (error == OTA_END_ERROR) Serial.println("Falha ao finalizar");
        });

        ArduinoOTA.begin();
        Serial.println("[OTA] Serviço iniciado. Hostname: " + String(MDNS_HOSTNAME));
    }

    void handleOTA() {
        ArduinoOTA.handle();
    }
}