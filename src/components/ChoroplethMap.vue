<template>
  <div ref="container" class="choropleth-map" style="width:100%;">
    <svg ref="svgEl"></svg>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onBeforeUnmount } from 'vue';
import * as d3 from 'd3';
import { useStore } from '@/stores/store.js';
import { getBivariateColor, computeBivariateThresholds } from '@/utils/colorScheme.js';

const store = useStore();
const svgEl = ref(null);
const container = ref(null);

const geoJsonUrl = new URL('../assets/us-states-geo.json', import.meta.url).href;

let svg, gStates, geoData, thresholds;
let projection, pathGen;
let ro;

async function loadGeo() {
  geoData = await d3.json(geoJsonUrl);
}

function createProjectionAndPath(width, height) {
  projection = d3.geoAlbersUsa();
  projection.fitSize([width, height], geoData);
  pathGen = d3.geoPath().projection(projection);
}

function renderStates(width, height) {
  if (!geoData) return;

  createProjectionAndPath(width, height);

  const data = store.dataForSelectedYear || [];
  thresholds = computeBivariateThresholds(data, d => d.education, d => d.income);
  const dataMap = new Map(data.map(d => [d.state, d]));

  gStates.selectAll('path.state')
    .data(geoData.features, d => d.properties.name)
    .join(
      enter => enter.append('path')
        .attr('class', 'state')
        .attr('d', pathGen)
        .on('click', (event, d) => {
          event.stopPropagation();
          store.setHighlightedState(d.properties.name);
        }),
      update => update.attr('d', pathGen)
    )
    .attr('fill', d => {
      const name = d.properties.name;
      const rec = dataMap.get(name);
      if (!rec) return '#f0f0f0';
      const fill = getBivariateColor(rec.education, rec.income, thresholds);
      if (store.selectedStates && store.selectedStates.length > 0 && !store.selectedStates.includes(name)) {
        return '#ededed';
      }
      return fill;
    })
    .attr('stroke', d => (store.highlightedState === d.properties.name ? '#000' : '#999'))
    .attr('stroke-width', d => (store.highlightedState === d.properties.name ? 2 : 0.5))
    .attr('opacity', d => {
      if (store.selectedStates && store.selectedStates.length > 0 && !store.selectedStates.includes(d.properties.name)) return 0.45;
      return 1;
    });
}

function resizeHandler() {
  const rect = container.value.getBoundingClientRect();
  const w = Math.max(320, Math.floor(rect.width));
  const h = Math.max(300, Math.floor(rect.height || (w * 0.6)));
  d3.select(svgEl.value)
    .attr('viewBox', `0 0 ${w} ${h}`)
    .attr('preserveAspectRatio', 'xMidYMid meet')
    .attr('width', '100%')
    .attr('height', 'auto');
  renderStates(w, h);
}

onMounted(async () => {
  svg = d3.select(svgEl.value);
  gStates = svg.append('g').attr('class', 'states-group');

  await loadGeo();

  // initial render
  resizeHandler();

  // resize observer
  ro = new ResizeObserver(() => resizeHandler());
  ro.observe(container.value);

  svg.on('click', (event) => {
    const target = event.target;
    if (target && target.tagName === 'svg') {
      store.clearHighlightedState();
    }
  });
});

onBeforeUnmount(() => {
  if (ro && container.value) ro.unobserve(container.value);
});

watch(() => [store.selectedYear, store.selectedStates, store.highlightedState, store.dataForSelectedYear], () => {
  // re-render with current container size
  if (!container.value) return;
  resizeHandler();
});
</script>


<style scoped>
.choropleth-map { height: 100%; }
.choropleth-map svg { width: 100%; height: 100%; display: block; }
.state { cursor: pointer; }
</style>