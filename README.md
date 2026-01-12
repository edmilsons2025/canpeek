# 🚗 CANPeek - Ferramenta de Engenharia Reversa CAN Bus

**CANPeek** é uma ferramenta *open-source* baseada em ESP32 projetada para **engenharia reversa, análise e monitoramento** de redes CAN (Controller Area Network) veiculares.

O projeto transforma um ESP32 comum em um servidor web com interface responsiva, permitindo que você visualize dados do veículo em tempo real no seu celular ou notebook, grave logs para análise posterior e utilize Inteligência Artificial para decodificar protocolos desconhecidos.

---

## ✨ Funcionalidades Principais

* **🕵️ Sniffer em Tempo Real:** Visualização bruta dos pacotes CAN (IDs e Bytes) trafegando na rede.
* **🏎️ Dashboard Visual:** Painel de instrumentos virtual (RPM, Velocidade, Portas, etc.) que roda diretamente no navegador. *Totalmente customizável via código.*
* **📼 Gravador e Player:** Grave sessões de tráfego CAN em arquivos `.CSV` e reproduza-os depois no "Player" integrado para analisar o comportamento bit a bit, ou exporte para análise externa.
* **🤖 IA-Ready (Pronto para IA):** A estrutura foi pensada para trabalhar com Inteligência Artificial. Exporte os CSVs gravados e envie para IAs (como ChatGPT, Claude, Gemini) para ajudar a descobrir qual ID corresponde a qual função do carro.
* **📡 OTA (Over-The-Air):** Atualize o firmware do ESP32 via Wi-Fi sem precisar desconectar o equipamento do carro ou abrir o painel.
* **📱 Portal de Configuração:** Conexão fácil com redes Wi-Fi locais através de um Captive Portal (WiFiManager).

---

## ⚠️ Aviso de Performance (Wi-Fi)

O ESP32 possui dois modos de operação Wi-Fi neste projeto:

1.  **Modo AP (Access Point):** O ESP32 cria sua própria rede (`CANPeek-Config`).
2.  **Modo Station (Cliente):** O ESP32 conecta na rede Wi-Fi da sua casa ou roteador do celular.

> **❗ IMPORTANTE:** O Modo AP serve **apenas** para a configuração inicial. A performance de transmissão de dados nele é limitada, causando lentidão e travamentos no Dashboard.
>
> **A recomendação oficial é conectar o ESP32 à sua rede Wi-Fi local (Hotspot do celular ou Roteador de garagem).** Isso garante baixa latência, alta velocidade e uma experiência fluida.

---

## 🛠️ Hardware Necessário e Ligação

O projeto utiliza componentes acessíveis e fáceis de encontrar:

1.  **Placa de Desenvolvimento ESP32** (ESP32-DevKit V1 ou similar).
2.  **Transceiver CAN SN65HVD230** (Funciona em 3.3V, ideal para o ESP32. **Não use módulos TJA1050 de 5V diretamente**).
3.  **Fios Jumper** e conexão com o OBD2 ou fiação CAN do veículo.

### Esquema de Ligação

A pinagem padrão está definida no arquivo `src/config.h`:

| ESP32 Pin | SN65HVD230 Pin | Descrição |
| :--- | :--- | :--- |
| **3V3** | **3V3 / VCC** | Alimentação (⚠️ NÃO ligue no 5V!) |
| **GND** | **GND** | Terra Comum |
| **GPIO 17** | **CTX** (TX) | Transmissão CAN (Do ESP para o Carro) |
| **GPIO 16** | **CRX** (RX) | Recepção CAN (Do Carro para o ESP) |
| | **CAN H** | Conectar ao pino CAN High do Veículo (OBD2 pino 6) |
| | **CAN L** | Conectar ao pino CAN Low do Veículo (OBD2 pino 14) |

> **Nota sobre Resistores:** O barramento CAN exige terminadores de 120Ω nas pontas. A maioria dos módulos SN65HVD230 vem com um resistor SMD de 120Ω soldado (geralmente marcado como R2). Se você estiver apenas "escutando" (sniffing) em um barramento veicular já existente (OBD2), esse resistor pode alterar a impedância da rede. **Se tiver problemas de comunicação, tente remover o resistor de 120Ω do módulo.**

---

## 🚀 Guia de Uso

### 1. Primeira Configuração (Wi-Fi)
1.  Alimente o ESP32.
2.  No seu celular/PC, procure a rede Wi-Fi **`CANPeek-Config`**.
3.  Ao conectar, uma página de configuração abrirá automaticamente (ou acesse `192.168.4.1`).
4.  Selecione sua rede Wi-Fi local, digite a senha e salve.
5.  **Atenção:** O dispositivo irá reiniciar. Reconecte seu celular na sua rede Wi-Fi normal.
6.  Acesse no navegador: **`http://canpeek.local`** (ou pelo IP que o roteador atribuiu).

### 2. Engenharia Reversa com IA 🤖
O **CANPeek** brilha quando usado em conjunto com IAs para decodificar protocolos:

1.  **Grave o Log:** No CANPeek, clique em **GRAVAR**. Execute uma ação no carro (ex: abrir a porta do motorista, ligar o farol). Pare a gravação para baixar o `.CSV`.
2.  **Pergunte à IA:** Envie o arquivo `.CSV` para uma IA (Gemini, ChatGPT, etc.) com o seguinte prompt:
    > *"Analise este log CSV de barramento CAN. Eu abri a porta do motorista por volta da linha 50. Identifique qual ID e qual Byte mudou nesse momento."*
3.  **Analise no Player:** Use a aba **Player** do CANPeek para carregar o CSV e visualizar graficamente o ID sugerido pela IA, confirmando a descoberta.

### 3. Personalizando a Dashboard
A Dashboard visual (`dashboard.html`) vem com códigos de exemplo (baseados em Nissan). **Você precisará adaptar para o seu carro.**

* Os códigos ficam em: `data/dashboard/dashboard.js`.
* Você pode enviar esse arquivo para a IA junto com suas descobertas:
    > *"Aqui está o meu dashboard.js. Descobri que no meu carro o RPM é o ID 0x2C4, bytes 0 e 1. Ajuste o código JavaScript para ler esse novo ID e atualizar o gráfico."*

### 4. Atualização via OTA (Over-The-Air)
Facilita o desenvolvimento sem precisar levar o notebook para dentro do motor ou desmontar o painel para plugar o USB.

1.  Garanta que seu PC e o ESP32 estão na mesma rede Wi-Fi.
2.  No **PlatformIO**, edite o `platformio.ini`:
    ```ini
    upload_protocol = espota
    upload_port = canpeek.local   ; Ou o endereço IP do ESP32
    ; upload_flags = --auth=admin ; Se você definiu senha no código
    ```
3.  Clique em "Upload". O firmware será enviado via Wi-Fi.

---

## 🤝 Contribua com a Comunidade (Database de IDs)

A engenharia reversa é um trabalho colaborativo! Se você descobriu os IDs do seu carro usando o CANPeek, **por favor, compartilhe com a comunidade.** Isso ajudará outros usuários a configurarem seus Dashboards mais rapidamente.

**Como contribuir:**
1.  Abra uma **Issue** ou um **Pull Request** neste repositório.
2.  Informe o **Modelo, Ano e Versão** do veículo.
3.  Liste os IDs descobertos.

**Exemplo de contribuição:**
```text
Veículo: Honda Civic LXR 2.0 (2014)
Protocolo: CAN 500kbps

IDs Descobertos:
- RPM: ID 0x1DC, Bytes 0 e 1 (Fórmula: (A * 256 + B) / 4)
- Velocidade: ID 0x158, Byte 4
- Temperatura Água: ID 0x324, Byte 0 (Fórmula: A - 40)
- Porta Motorista Aberta: ID 0x400, Byte 2, Bit 0
