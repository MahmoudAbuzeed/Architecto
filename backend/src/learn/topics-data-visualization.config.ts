import type { TopicConfig } from './topics.config';

export const DATA_VISUALIZATION_TOPICS: TopicConfig[] = [
  {
    slug: 'dataviz-principles',
    title: 'Data Visualization Principles',
    description:
      'Learn the principles of effective data visualization — chart selection, visual encoding, and avoiding misleading charts.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply pre-attentive attributes: color, size, shape, position',
      'Choose the right chart type for your data and message',
      'Avoid misleading charts: truncated axes, 3D charts, dual axes',
      'Apply the data-ink ratio principle',
      'Use color accessibly and purposefully',
    ],
  },
  {
    slug: 'dataviz-matplotlib-seaborn',
    title: 'Matplotlib & Seaborn',
    description:
      'Create publication-quality statistical charts with Matplotlib and Seaborn.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create line, bar, scatter, histogram, and box plots',
      'Customize figures with titles, labels, and annotations',
      'Apply Seaborn for statistical visualizations (pairplot, heatmap)',
      'Create multi-subplot layouts with gridspec',
      'Style charts with themes and color palettes',
    ],
  },
  {
    slug: 'dataviz-plotly',
    title: 'Interactive Visualizations with Plotly',
    description:
      'Build interactive, web-ready charts and dashboards with Plotly Express and Plotly Graph Objects.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create interactive charts with Plotly Express',
      'Add hover tooltips, zoom, and filter controls',
      'Build subplot grids with Plotly subplots',
      'Apply Plotly Graph Objects for custom chart types',
      'Export Plotly charts to HTML and PNG',
    ],
  },
  {
    slug: 'dataviz-d3',
    title: 'D3.js for Custom Visualizations',
    description:
      'Create custom, interactive data visualizations for the web with D3.js.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 35,
    learningObjectives: [
      'Select and bind data to DOM elements',
      'Apply D3 scales and axes',
      'Build responsive SVG charts with D3',
      'Animate chart transitions with D3 transitions',
      'Create force-directed graphs and tree layouts',
    ],
  },
  {
    slug: 'dataviz-dashboards',
    title: 'Dashboard Design & Development',
    description:
      'Design and build data dashboards that inform decisions — layout, interactivity, and performance.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply dashboard design principles: focus, hierarchy, consistency',
      'Build dashboards with Streamlit for rapid prototyping',
      'Design production dashboards with Grafana (for metrics)',
      'Use Tableau or Looker for business intelligence dashboards',
      'Implement filter, drill-down, and cross-filtering interactions',
    ],
  },
  {
    slug: 'dataviz-geospatial',
    title: 'Geospatial Visualization',
    description:
      'Visualize geographic data on maps with Folium, Kepler.gl, and Mapbox.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create choropleth maps with Plotly and Folium',
      'Plot GPS coordinates on interactive maps',
      'Apply hexbin and heatmaps for density visualization',
      'Use Kepler.gl for large-scale geospatial data',
      'Connect PostGIS data to mapping libraries',
    ],
  },
  {
    slug: 'dataviz-time-series',
    title: 'Time Series Visualization',
    description:
      'Visualize trends, seasonality, and anomalies in time series data.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Plot time series with appropriate time axes and formatting',
      'Visualize trends with rolling averages and trendlines',
      'Show seasonal decomposition charts',
      'Highlight anomalies and events on time series',
      'Build real-time streaming visualizations with Grafana',
    ],
  },
  {
    slug: 'dataviz-storytelling',
    title: 'Data Storytelling',
    description:
      'Tell compelling stories with data — narrative structure, annotation, and presentation skills.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the data storytelling framework: context → insight → action',
      'Add annotations and callouts to highlight key insights',
      'Build scrollytelling visualizations for the web',
      'Use the "so what" test for every chart you make',
      'Present data stories to executive audiences effectively',
    ],
  },
  {
    slug: 'dataviz-performance',
    title: 'Visualization at Scale',
    description:
      'Visualize large datasets efficiently — WebGL rendering, data aggregation, and streaming charts.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use WebGL-based rendering for millions of points (deck.gl)',
      'Apply server-side aggregation before rendering',
      'Implement progressive loading for large chart datasets',
      'Use canvas vs SVG for performance trade-offs',
      'Profile chart rendering performance in the browser',
    ],
  },
  {
    slug: 'dataviz-observable',
    title: 'Observable & Reactive Notebooks',
    description:
      'Create reactive, collaborative data visualizations with Observable Framework and notebooks.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Build reactive notebooks in Observable',
      'Share and collaborate on data visualizations online',
      'Use Observable Plot for concise chart creation',
      'Deploy an Observable Framework data app',
      'Embed Observable visualizations in websites and reports',
    ],
  },
];
