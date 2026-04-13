<template>
  <div class="year-slider d-flex align-items-center gap-3">
    <label class="mb-0">Year</label>
    <input
      v-if="years.length"
      type="range"
      :min="0"
      :max="years.length - 1"
      v-model.number="selectedIndex"
      class="form-range"
    />
    <div class="fw-bold">{{ currentYear }}</div>
  </div>
</template>

<script setup>
import { computed, watch, onMounted, ref } from 'vue';
import { useStore } from '@/stores/store.js';

const store = useStore();
const years = computed(() => store.availableYears || []);

const selectedIndex = computed({
  get: () => {
    const idx = years.value.indexOf(store.selectedYear);
    return idx >= 0 ? idx : 0;
  },
  set: (i) => {
    const y = years.value[i] ?? years.value[0];
    if (y) store.changeSelectedYear(y);
  }
});

const currentYear = computed(() => store.selectedYear);

watch(years, (ny) => {
  if (ny.length && !store.selectedYear) store.changeSelectedYear(ny[0]);
});

onMounted(() => {
  if (years.value.length && !store.selectedYear) store.changeSelectedYear(years.value[0]);
});
</script>

<style scoped>
.year-slider { gap: 10px; }
.form-range { width: 320px; }
</style>