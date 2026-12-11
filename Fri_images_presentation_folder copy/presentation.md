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

<img src="/Users/jojo/Documents/Macbook/Obsidian/Archi_Hub_System🏝️/2_👤_Body/01_⽊_Tree_of_life/004_⚪️L4_Disciplines/0001_Current/00003_🎓_Education_MDU/04_Education_MDU/ITE_130_Interaktiva användargränssnitt/CalmWave/images_presentation_folder/SCR-20261211-hkyz.png" alt="Slide 1 chart" class="img-fluid rounded">
<br><br>

###  Atomic Design
<img src="/Users/jojo/Documents/Macbook/Obsidian/Archi_Hub_System🏝️/2_👤_Body/01_⽊_Tree_of_life/004_⚪️L4_Disciplines/0001_Current/00003_🎓_Education_MDU/04_Education_MDU/ITE_130_Interaktiva användargränssnitt/CalmWave/images_presentation_folder/Atomic-Design-Systems-01.webp" alt="Slide 1 chart" class="img-fluid rounded">
<br><br>

### Koppling till Bootstrap och Chart.js

The Five Stages
1. Atoms
2. Molecules
    Bootstrap <--- Inne i detta lager
3. Organisms
    Chart.js <--- Nästa lager
4. Templates
5. Pages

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
<img src="/Users/jojo/Documents/Macbook/Obsidian/Archi_Hub_System🏝️/2_👤_Body/01_⽊_Tree_of_life/004_⚪️L4_Disciplines/0001_Current/00003_🎓_Education_MDU/04_Education_MDU/ITE_130_Interaktiva användargränssnitt/CalmWave/images_presentation_folder/SCR-20261211-idnh.png" alt="Slide 1 chart" class="img-fluid rounded">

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
