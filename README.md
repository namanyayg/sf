# San Francisco Neighborhood Map

A minimal, aesthetic full-screen map of San Francisco using Mapbox GL JS, ready for neighborhood data visualization.

## Setup

1. Get a Mapbox access token from [mapbox.com](https://www.mapbox.com/)
2. Replace `YOUR_MAPBOX_ACCESS_TOKEN` in `script.js` with your actual token
3. Open `index.html` in a web browser or serve with a local server

## Features

- Full-screen minimal design
- Smooth interactions and animations
- Custom styled controls
- Ready for neighborhood CSV data overlay
- Responsive hover effects
- Clean, modern aesthetic

## Adding Neighborhood Data

The map includes a `addNeighborhoodData()` function ready to accept GeoJSON data converted from your CSV file. The visualization will show neighborhoods with color-coded density and interactive hover effects.