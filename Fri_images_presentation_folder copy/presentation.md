## Verktygslådan 🧰 - CDN (Content Delivery Network)

### Det verktygslåder som vi har använt i kursen

- Används i head delen av html
```
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script> 
````

```
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/css/bootstrap.min.css"rel="stylesheet">
```
<br><br>
- En global databas med olika bibliotek inne där komponenter och andra element finns att använda
- Processen fungerar som så att det skickas en Request och Response som senare sparas i cache minnet (alltså ramminet)

<img width="784" height="575" alt="SCR-20261211-hkyz" src="https://github.com/user-attachments/assets/7fa02d5c-c36a-4be3-bccc-df70914581ed" />
<br><br>

###  Atomic Design
<img width="936" height="346" alt="Atomic-Design-Systems-01" src="https://github.com/user-attachments/assets/7ede213b-d27c-4a41-8672-f370e20ecca6" />

<br><br>

### Koppling till Bootstrap och Chart.js

The Five Stages
1. Atoms
2. Molecules
<br><br>
    Bootstrap <--- Inne i detta lager
4. Organisms
<br><br>
    Chart.js <--- Nästa lager
6. Templates
7. Pages

<br><br>
## Målarduken & Ramen
Steg 1
- För att kunna börja med rita så behövs det en ram
då används < canvas >

steg 2
- Denna finns inne i PulsView.js som är (linjediagram)
```
 <canvas id="pulse-chart" aria-label="Linje diagram med puls och mättider under dagen" role="img"></canvas>
```
<br><br>

### Varför linjediagram chart är så användbart? 
- Lättare individuel view
- Spåra mönster över tid
- Mer specefikt om själva problemet
<img width="752" height="546" alt="SCR-20261211-idnh" src="https://github.com/user-attachments/assets/c708dd98-02e8-4f57-8758-b76556699203" />


Steg 3
- Ramverket behöver begränsning för att kunna anpassa sig då används 

```
.chart-wrap { height: 260px; } (för linjediagrammet)
````

````
.bar-chart-wrap { height: 210px; } (för stapeldiagrammet)
`````

<br><br>

Steg 4
- chartConfig.js innhåller själva rit instruktionerna samt hur delarna är anslutna till varandra
