import { defineStore } from 'pinia';
import * as d3 from 'd3';

// Use Vite-safe URLs for assets
const incomeDataUrl = new URL('../assets/usa_personal-income-by-state_2006-2019.csv', import.meta.url).href;
const educationDataUrl = new URL('../assets/usa_ba-degree-or-higher_2006-2019.csv', import.meta.url).href;

export const useStore = defineStore({
  id: 'main',
  state: () => ({
    selectedYear: '2006',
    selectedStates: [],            // states selected by brushing
    highlightedState: null,        // state clicked on the map
    personalIncomeRaw: [],         // raw CSV rows for income
    educationRaw: [],              // raw CSV rows for education
    dataByState: {},               // merged structure keyed by state
    years: [],                     // available years (strings)
  }),
  actions: {
    async loadData() {
      try {
        // Load CSVs using d3.csv (returns array of objects)
        const [incomeRows, educationRows] = await Promise.all([
          d3.csv(incomeDataUrl),
          d3.csv(educationDataUrl),
        ]);

        this.personalIncomeRaw = incomeRows;
        this.educationRaw = educationRows;

        // Determine year columns from CSV header (assume both have same years)
        const headerKeys = incomeRows.length ? Object.keys(incomeRows[0]) : [];
        const years = headerKeys.filter(k => k !== 'State');
        this.years = years.map(y => y.toString());

        // Build merged dataByState: { StateName: { state, income: {year:val}, education: {year:val} } }
        const map = {};

        const parseRowToMap = (rows, keyName) => {
          rows.forEach(r => {
            const stateName = r.State;
            if (!map[stateName]) map[stateName] = { state: stateName, income: {}, education: {} };
            years.forEach(y => {
              const raw = r[y];
              const num = raw === undefined || raw === '' ? null : +raw;
              map[stateName][keyName][y] = Number.isFinite(num) ? num : null;
            });
          });
        };

        parseRowToMap(incomeRows, 'income');
        parseRowToMap(educationRows, 'education');

        this.dataByState = map;

      } catch (error) {
        console.error('Error loading/parsing CSVs in store.loadData():', error);
      }
    },

    changeSelectedYear(year) {
      this.selectedYear = year.toString();
      // clear brush/map selections when year changes to avoid stale selections
      this.selectedStates = [];
      this.highlightedState = null;
    },

    // Update brush selection (array of state names)
    setSelectedStates(statesArray) {
      this.selectedStates = Array.isArray(statesArray) ? [...statesArray] : [];
    },

    clearSelectedStates() {
      this.selectedStates = [];
    },

    // Map click selection
    setHighlightedState(stateName) {
      this.highlightedState = stateName || null;
    },

    clearHighlightedState() {
      this.highlightedState = null;
    },
  },
  getters: {
    // Return array of { state, value } for selected year (income)
    filteredPersonaleIncome: (state) => {
      if (!state.years.length || !Object.keys(state.dataByState).length) return [];
      const year = state.selectedYear;
      return Object.values(state.dataByState).map(d => ({
        state: d.state,
        value: d.income[year] != null ? d.income[year] : 0,
      }));
    },

    // Return array of { state, value } for selected year (education)
    filteredBaDegreeOrHigher: (state) => {
      if (!state.years.length || !Object.keys(state.dataByState).length) return [];
      const year = state.selectedYear;
      return Object.values(state.dataByState).map(d => ({
        state: d.state,
        value: d.education[year] != null ? d.education[year] : 0,
      }));
    },

    // Combined data for the selected year: [{ state, income, education }]
    dataForSelectedYear: (state) => {
      if (!state.years.length || !Object.keys(state.dataByState).length) return [];
      const year = state.selectedYear;
      return Object.values(state.dataByState).map(d => ({
        state: d.state,
        income: d.income[year] != null ? d.income[year] : null,
        education: d.education[year] != null ? d.education[year] : null,
      }));
    },

    availableYears: (state) => state.years,
  },
});