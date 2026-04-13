<template>
  <div class="container py-3">
     <h1 class="mb-3">US: Income vs. Educational Attainment (2006–2019)</h1>

    <YearSlider />

   <div class="row mt-3 align-items-start">
      <div class="col-lg-6 d-flex">
        <div class="map-wrapper w-100">
        <ChoroplethMap />
      </div>
      </div>
       <div class="col-lg-6 d-flex">
        <div class="scatter-wrapper w-100">
        <Scatterplot />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useStore } from '@/stores/store.js';

import YearSlider from '@/components/YearSlider.vue';
import ChoroplethMap from '@/components/ChoroplethMap.vue';
import Scatterplot from '@/components/Scatterplot.vue';

const store = useStore();

onMounted(async () => {
  await store.loadData();
  if (store.availableYears && store.availableYears.length) {
    store.changeSelectedYear(store.availableYears[0]);
  }
});
</script>

<style>
.map-wrapper, .scatter-wrapper { height: 520px; }
@media (max-width: 992px) {
  .map-wrapper, .scatter-wrapper { height: 420px; }
}
</style>