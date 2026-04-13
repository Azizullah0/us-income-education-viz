# US Income vs Education Visualization

[![Vue](https://img.shields.io/badge/Vue-3.4-green.svg)](https://vuejs.org/)
[![D3](https://img.shields.io/badge/D3-7.9-orange.svg)](https://d3js.org/)
[![Vite](https://img.shields.io/badge/Vite-5.2-blue.svg)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

An interactive data visualization dashboard that explores the complex relationship between personal income and educational attainment across all US states from 2006 to 2019. This project demonstrates advanced multivariate visualization techniques using bivariate choropleth mapping and linked interactive views.

## ✨ Features

- **Bivariate Choropleth Map**: Simultaneously visualizes two variables (income and education) using a sophisticated 3×3 color matrix
- **Interactive Scatter Plot**: Explore correlations with brushing and selection capabilities
- **Temporal Analysis**: Year slider enables trend exploration across 14 years of data
- **Linked Visualizations**: Selections in one view automatically highlight in the other
- **Responsive Design**: Optimized for desktop and mobile viewing
- **Real Data**: Uses actual US Census Bureau data for educational attainment and personal income

## 🎯 Demo

[View Live Demo](https://your-github-username.github.io/repo-name/) *(replace with your GitHub Pages URL)*

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/us-income-education-viz.git
cd us-income-education-viz

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📊 Data Sources

- **Educational Attainment**: Percentage of population with bachelor's degree or higher (US Census Bureau)
- **Personal Income**: Average yearly personal income by state (US Census Bureau)
- **Geographic Data**: US state boundaries (GeoJSON format)

## 🛠️ Tech Stack

- **Frontend Framework**: Vue 3 (Composition API)
- **Build Tool**: Vite
- **Visualization**: D3.js v7.9
- **State Management**: Pinia v2.2
- **Styling**: Bootstrap v5.3
- **Data Processing**: D3.js CSV parsing

## 📁 Project Structure

```
src/
├── components/
│   ├── ChoroplethMap.vue    # Bivariate choropleth map
│   ├── Scatterplot.vue      # Interactive scatter plot
│   └── YearSlider.vue       # Time navigation slider
├── stores/
│   └── store.js             # Pinia state management
├── utils/
│   └── colorScheme.js       # Bivariate color utilities
└── assets/
    ├── *.csv                # Census data files
    ├── us-states-geo.json   # Geographic boundaries
    └── *.css                # Stylesheets
```

## 🎨 Visualization Details

### Bivariate Color Scheme
The choropleth map uses a 3×3 color matrix where:
- **X-axis**: Educational attainment tertiles (low/medium/high)
- **Y-axis**: Personal income tertiles (low/medium/high)
- **Colors**: Range from light gray (low education, low income) to dark purple (high education, high income)

### Interactions
- **Map Click**: Select individual states
- **Scatter Brush**: Multi-select states via rectangular selection
- **Year Navigation**: Slider updates all visualizations simultaneously
- **Hover Tooltips**: State information on scatter plot points

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- US Census Bureau for providing the data
- Vue.js and D3.js communities for excellent documentation
- Inspired by multivariate visualization research

## 📈 Keywords

`vue` `vue3` `d3` `d3js` `data-visualization` `choropleth` `scatter-plot` `interactive` `bivariate` `multivariate` `us-states` `education` `income` `census-data` `pinia` `vite` `bootstrap` `geospatial` `temporal-analysis` `responsive-design`