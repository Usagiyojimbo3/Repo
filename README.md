---
feature: 2_👤_Body/01_⽊_Tree_of_life/004_⚪️L4_Disciplines/0001_Current/00003_🎓_Education_MDU/04_Education_MDU/ITE_130_Interaktiva användargränssnitt/Uni/Repo/Image/image_1.png
thumbnail: thumbnails/resized/1dc199d02884a3d2d2d6010dfaa2c362_86cf658e.webp
---
## Innehållsförteckning
- ### Mikrokontroller & Inbyggda system
- ### Data & Information
- ### Internet of Things (IoT)
- ### Verktygskedja i Arduino IDE
- ### Blinkprogram


## Microcontroller
---
- **CPU** = Själva hjärnan i en microcontroller som tar hand om firmware instruktioner
    
- **Minne** = Minne som lagrar och håller koll på firmware instruktioner som körs under stunden.
    
- **Interface (I/O)** = Detta är kopplat till själva hållen eller benen som finns på en Microcontroller. 
    
- **Embedded system** (Inbyggda system) =
	Elektronik som är specificera att kunna utföra en eller fåtal uppgifter väldigt bra.

![NodeMCU ESP8266 Pinout](Image/image_1.png)

## Data & Information
---

### Data
- Det är råa uppgifter som ofta är nummer eller text men också kan vara symboler som representerar någonting abstrakt
- Förtydlig Illustration: Se det som bitar som inte har någon mening
	
- Nyckelord: Representerar någonting
(Example `28.5` (eller bara en rå elektrisk signal som `01101100`).)

### Information
- Data som har kontext / sammanhang / mening / syfte 
- Förtydlig Illustration: Se det som limmet som får "pusselbitarna" ihop där det behövs någon typ av struktur i mönstret för att det ska bli begriplig mening

- Nyckelord: Kontext bakom data
(Example Kontoret är 28.5 °C)

## Internet of Things
---
### Kommunikationsprotokoll
- **TCP (Transmission Control Protocol)** =
Fundamentala grunden för att kommunikation ska fungera mellan olika enheter

### HTTP (Hypertext Transfer Protocol) (Direkt kommunikation)-> 
- **Model som handlar om (Request / Response)**
[Klient] ──── Request (Fråga) ────▶ [Server]
[Klient] ◀─── Response (Svar) ──── [Server]

![NodeMCU ESP8266 Pinout](Image/image_2.png)

### MQTT (Message Queuing Telemetry Transport), (Mellanhand stadium som dirigerar)
- En annan model som använder sig av (Publish /broker/ Subscribe)


- [Publisher] ── Publish ──▶ [ BROKER ] ──▶ [Subscriber 1]
                                      └──▶ [Subscriber 2]

![NodeMCU ESP8266 Pinout](Image/image_3.png)


### MAC-adress (Media Access Control)
- Tillhör själva enheten och är unik.
(Example A4:C3:F0:85:AC:2D som skapas till varje enhet) (Ungefär som personnummer)


### IP-adress (Internet Protocol)
- Private —> Den lokala adressen 
(Example 192.168.1.45) (Hem adress)

## Verktygskedja/pipeline 
---

### Source code -> 
- Logisk datorspråk som människor använder som skulle kunna vara Högnivåspråk eller Lågnivåspråk


### Compiler ->
- Translator eller översättare som formaterar språket så att datorn ska kunna hantera instruktioner.


### Linker ->
- Bakar in biblioteket (libraries, Dependencies, packages) som tillhör själva software eller hardware

![NodeMCU ESP8266 Pinout](Image/image_4.png)

### Executable file ->  
- Innehåller debug-data, en form av logisk kontroll för att säkerställa att koden fungerar.
	

### Firmware -> 
- Detta är mjukvara som har nära koppling till hårdvaran. Mjukvaran ligger i ett minneschip


### Bränner in firmware ->
- Bränner / flashar in mjukvaran till hårdvaran igenom USB-kabeln
![NodeMCU ESP8266 Pinout](Image/image_5.png)

- [Source Code] ──▶ (Compiler) ──▶ [Object Code] ──┐
                                                 ├──▶ (Linker) ──▶ [Firmware]
                                   [Library] ────┘

## Blinkprogram
---
Kod som användes under blinkprogram

```
//  Denna rad körs i början av programet för att få en start
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

//  Denna loop används för att köra kom programmet
void loop() {
  digitalWrite(LED_BUILTIN, HIGH);  // High innebär att spänning eller volt blir hög
  
  delay(1000);                      // Sedan kommer det väntestund
  
  digitalWrite(LED_BUILTIN, LOW);   // Low innebär att spänningen blir låg och släcker sedan diodern
  
  delay(1000);                      // Sedan kommer det väntestund
}
```
