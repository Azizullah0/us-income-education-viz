<template>
  <div ref="container" class="scatterplot-container">
    <svg ref="svg"></svg>

  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue';
import * as d3 from 'd3';
import { useStore } from '@/stores/store.js';
import { bivariateColorScheme } from '@/utils/colorScheme.js';

const store = useStore();
const container = ref(null);
const svg = ref(null);
const lastClicked = ref('None');
const lastHovered = ref('None');

let svgSel, g, xAxisG, yAxisG, brushG, brush, xScale, yScale;
let currentData = [];
let ro;
const margin = { top: 40, right: 30, bottom: 60, left: 80 };

function initGroups() {
  svgSel.selectAll('*').remove();
  g = svgSel.append('g').attr('transform', `translate(${margin.left},${margin.top})`);
  xAxisG = g.append('g').attr('class', 'x-axis');
  yAxisG = g.append('g').attr('class', 'y-axis');
  brushG = g.append('g').attr('class', 'brush');
}

function createScales(innerW, innerH) {
  xScale = d3.scaleLinear().range([0, innerW]);
  yScale = d3.scaleLinear().range([innerH, 0]);
}

function drawAxes(innerW, innerH) {
  xAxisG.attr('transform', `translate(0,${innerH})`)
    .call(d3.axisBottom(xScale).ticks(6).tickFormat(d3.format(".1f")));
  yAxisG.call(d3.axisLeft(yScale).ticks(6).tickFormat(d3.format("$,")));
  g.selectAll('.x-label').data([0]).join('text')
    .attr('class', 'x-label')
    .attr('x', innerW / 2)
    .attr('y', innerH + 45)
    .attr('text-anchor', 'middle')
    .text("Educational Attainment: Bachelor's Degree or Higher (%)");
  g.selectAll('.y-label').data([0]).join('text')
    .attr('class', 'y-label')
    .attr('transform', `translate(${-55},${innerH/2}) rotate(-90)`)
    .attr('text-anchor', 'middle')
    .text('Average Yearly Personal Income (in $)');
}

function drawBackground_equalBins() {
  const xDom = xScale.domain();
  const yDom = yScale.domain();
  const ex0 = xDom[0], ex1 = xDom[1];
  const ey0 = yDom[0], ey1 = yDom[1];
  const eduEdges = [ex0, ex0 + (ex1 - ex0) / 3, ex0 + 2 * (ex1 - ex0) / 3, ex1];
  const incEdges = [ey0, ey0 + (ey1 - ey0) / 3, ey0 + 2 * (ey1 - ey0) / 3, ey1];

  const cells = [];
  for (let e = 0; e < 3; e++) {
    for (let i = 0; i < 3; i++) {
      cells.push({ e, i, x0: eduEdges[e], x1: eduEdges[e + 1], y0: incEdges[i], y1: incEdges[i + 1] });
    }
  }

  const bg = g.selectAll('rect.bg-cell').data(cells, d => `${d.e}-${d.i}`);
  bg.join(
    enter => enter.append('rect')
      .attr('class', 'bg-cell')
      .attr('x', d => xScale(d.x0))
      .attr('y', d => yScale(d.y1))
      .attr('width', d => Math.max(0, xScale(d.x1) - xScale(d.x0)))
      .attr('height', d => Math.max(0, yScale(d.y0) - yScale(d.y1)))
      .attr('fill', d => bivariateColorScheme[2 - d.i][d.e])
      .attr('pointer-events', 'none')
      .attr('opacity', 0.3),
    update => update
      .attr('x', d => xScale(d.x0))
      .attr('y', d => yScale(d.y1))
      .attr('width', d => Math.max(0, xScale(d.x1) - xScale(d.x0)))
      .attr('height', d => Math.max(0, yScale(d.y0) - yScale(d.y1)))
      .attr('fill', d => bivariateColorScheme[2 - d.i][d.e])
  );
}
function drawPoints() {
  console.log(' Drawing points with data:', currentData.length);
  
  // Clear existing points first
  g.selectAll('circle.point').remove();
  
  const points = g.selectAll('circle.point').data(currentData, d => d.state);
  
  // ENTER: Create new circles
  const circlesEnter = points.enter()
    .append('circle')
    .attr('class', 'point')
    .attr('r', 5) // Normal size
    .attr('cx', d => xScale(d.education))
    .attr('cy', d => yScale(d.income))
    .attr('fill', '#333')
    .attr('stroke', '#fff')
    .attr('stroke-width', 1)
    .attr('opacity', 0.9)
    .style('cursor', 'pointer')
    .style('pointer-events', 'all')
    // Hover events with tooltip
    .on('mouseover', function(event, d) {
      event.stopPropagation(); // Prevent brush from interfering
      lastHovered.value = d.state;
      console.log('HOVER SUCCESS!', d.state);
      
      // Create tooltip
      const tooltip = d3.select('body')
        .append('div')
        .attr('class', 'scatter-tooltip')
        .style('position', 'fixed')
        .style('left', (event.pageX + 10) + 'px')
        .style('top', (event.pageY - 10) + 'px')
        .style('background', 'rgba(0, 0, 0, 0.85)')
        .style('color', 'white')
        .style('padding', '8px 12px')
        .style('border-radius', '4px')
        .style('font-size', '12px')
        .style('font-family', 'Arial, sans-serif')
        .style('z-index', '10000')
        .style('pointer-events', 'none')
        .style('white-space', 'nowrap')
        .style('box-shadow', '0 2px 8px rgba(0,0,0,0.3)')
        .text(d.state);
      
      // Highlight circle on hover
      d3.select(this)
        .attr('r', 7)
        .attr('stroke', '#000')
        .attr('stroke-width', 2);
    })
    .on('mousemove', function(event) {
      event.stopPropagation(); // Prevent brush from interfering
      // Update tooltip position
      d3.select('.scatter-tooltip')
        .style('left', (event.pageX + 10) + 'px')
        .style('top', (event.pageY - 10) + 'px');
    })
    .on('mouseout', function(event) {
      event.stopPropagation(); // Prevent brush from interfering
      console.log(' MOUSEOUT SUCCESS!');
      
      // Remove tooltip
      d3.selectAll('.scatter-tooltip').remove();
      
      // Reset circle style (but keep highlight if this is the highlighted state)
      const circle = d3.select(this);
      const isHighlighted = store.highlightedState === circle.datum().state;
      
      circle
        .attr('r', isHighlighted ? 8 : 5)
        .attr('stroke', isHighlighted ? '#ff0000' : '#fff')
        .attr('stroke-width', isHighlighted ? 3 : 1);
    })
    .on('click', function(event, d) {
      event.stopPropagation(); // Prevent brush from interfering
      lastClicked.value = d.state;
      console.log(' CLICK SUCCESS!', d.state);
      store.setHighlightedState(d.state);
    });

  // UPDATE: Update existing circles when highlightedState changes
  points.merge(circlesEnter)
    .attr('stroke', d => (store.highlightedState === d.state ? '#ff0000' : '#fff'))
    .attr('stroke-width', d => (store.highlightedState === d.state ? 3 : 1))
    .attr('r', d => (store.highlightedState === d.state ? 8 : 5))
    .attr('opacity', d => {
      // Handle brush selection opacity
      if (store.selectedStates && store.selectedStates.length && !store.selectedStates.includes(d.state)) return 0.35;
      return 0.9;
    });

  // EXIT: Remove old circles
  points.exit().remove();
}
function onBrushStart(event) {
  console.log(' Brush started');
  event.stopPropagation(); // Prevent circle events during brushing
}

function onBrush(event) {
  console.log(' Brushing...');
  if (!event.selection) return;
  
  const [[x0, y0], [x1, y1]] = event.selection;
  const selected = currentData.filter(d => {
    const x = xScale(d.education);
    const y = yScale(d.income);
    return x >= x0 && x <= x1 && y >= y0 && y <= y1;
  }).map(d => d.state);
  
  console.log(' Selected states:', selected);
  store.setSelectedStates(selected);
}

function onBrushEnd(event) {
  console.log(' Brush ended');
  if (!event.selection) {
    console.log(' Brush cleared');
    store.clearSelectedStates();
    return;
  }
}

function updateChart() {
  console.log(' UpdateChart called, data length:', currentData.length);
  
  if (!svgSel || svgSel.empty()) return;
  if (!g || g.empty()) initGroups();

  const raw = store.dataForSelectedYear || [];
  currentData = raw.filter(d => d.income != null && d.education != null);

  if (!currentData.length) return;

  const eduExtent = d3.extent(currentData, d => d.education);
  const incExtent = d3.extent(currentData, d => d.income);
  const eduPad = (eduExtent[1] - eduExtent[0]) * 0.05;
  const incPad = (incExtent[1] - incExtent[0]) * 0.05;

  const vb = svgSel.attr('viewBox') || '0 0 600 400';
  const parts = vb.split(' ');
  const innerW = +parts[2] - margin.left - margin.right;
  const innerH = +parts[3] - margin.top - margin.bottom;

  createScales(innerW, innerH);
  xScale.domain([eduExtent[0] - eduPad, eduExtent[1] + eduPad]);
  yScale.domain([incExtent[0] - incPad, incExtent[1] + incPad]);

  drawAxes(innerW, innerH);
  drawBackground_equalBins();
  drawPoints();

  // Re-initialize brush with proper event handling
  brush = d3.brush()
    .extent([[0, 0], [innerW, innerH]])
    .on('start', onBrushStart)
    .on('brush', onBrush)
    .on('end', onBrushEnd);

  brushG.call(brush);
  
  // Ensure brush is behind points for proper event handling
  brushG.lower();
}

function resize() {
  const rect = container.value.getBoundingClientRect();
  const w = Math.max(320, Math.floor(rect.width));
  const h = Math.max(320, Math.floor(w * 0.65));
  svgSel.attr('viewBox', `0 0 ${w} ${h}`).attr('preserveAspectRatio', 'xMidYMid meet');

  initGroups();

  const innerW = w - margin.left - margin.right;
  const innerH = h - margin.top - margin.bottom;
  createScales(innerW, innerH);

  updateChart();
}

onMounted(() => {
  console.log('Component mounted');
  
  svgSel = d3.select(svg.value);
  
  ro = new ResizeObserver(() => resize());
  ro.observe(container.value);
  resize();
});

onBeforeUnmount(() => {
  if (ro && container.value) ro.unobserve(container.value);
});

watch(() => [store.selectedYear, store.dataForSelectedYear, store.selectedStates, store.highlightedState], updateChart);
</script>

<style scoped>
.scatterplot-container { 
  position: relative; 
  width: 100%; 
  height: 100%; 
  min-height: 400px;
}

.scatterplot-container svg { 
  display: block; 
  width: 100%; 
  height: 100%; 
  background: white;
}

.point { 
  cursor: pointer !important;
  pointer-events: all !important;
}

.debug-info {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(0,0,0,0.8);
  color: white;
  padding: 10px;
  border-radius: 5px;
  font-size: 12px;
  z-index: 1000;
}
</style>

<style>
/* Global tooltip styles */
.scatter-tooltip {
  pointer-events: none !important;
  z-index: 10000 !important;
}

/* Ensure brush doesn't block circle events */
.brush {
  pointer-events: none !important;
}

.brush > * {
  pointer-events: all !important;
}
</style>