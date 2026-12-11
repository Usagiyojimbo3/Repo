# Chart.js – kort guide

Chart.js behöver tre delar: ladda biblioteket via CDN, skapa en `<canvas>` och koppla canvasen till JavaScript.

## HTML och CSS

```html
<div class="chart-container">
  <canvas id="pulse-chart"></canvas>
</div>
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script src="app.js"></script>
```

```css
.chart-container {
  position: relative;
  height: 260px;
}
```

Canvasen är ritytan. Behållaren ger diagrammet en tydlig höjd.

## Flera kurvor

```javascript
const canvas = document.getElementById("pulse-chart");
const chart = new Chart(canvas, {
  type: "line",
  data: {
    labels: ["09:00", "09:05", "09:10"],
    datasets: [
      { label: "Elevens puls", data: [76, 84, 108] },
      { label: "Normalgräns", data: [90, 90, 90] }
    ]
  }
});

// Ändra datasetens data och anropa update när ny sensordata kommer.
chart.data.datasets[0].data.push(95);
chart.data.labels.push("09:15");
chart.update();
```

Varje `dataset` blir en egen kurva i samma diagram.
