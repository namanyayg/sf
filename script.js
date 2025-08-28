// Replace with your Mapbox access token
mapboxgl.accessToken = 'pk.eyJ1IjoibmFtYW55YXlnIiwiYSI6ImNtZXVwNHVqNjA0dWsybnB4ZW5jeGZzdzAifQ.qNhaY6NWB7ABcGL8pVkfVA';

const map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/satellite-streets-v12', // Realistic satellite + streets
    center: [-122.4194, 37.7749], // San Francisco coordinates
    zoom: 12,
    pitch: 45, // 3D angle for depth
    bearing: -15, // Slight rotation for dynamic view
    antialias: true,
    attributionControl: false,
    terrain: { source: 'mapbox-dem', exaggeration: 1.5 } // Add terrain
});

// Add navigation control with custom styling
map.addControl(new mapboxgl.NavigationControl({
    showCompass: false,
    showZoom: true,
    visualizePitch: false
}), 'top-right');

// Add geolocate control
map.addControl(new mapboxgl.GeolocateControl({
    positionOptions: {
        enableHighAccuracy: true
    },
    trackUserLocation: true,
    showUserHeading: true
}), 'top-right');

// Enhanced map styling and effects
map.on('load', () => {
    // Add terrain source for 3D elevation
    map.addSource('mapbox-dem', {
        type: 'raster-dem',
        url: 'mapbox://mapbox.terrain-rgb',
        tileSize: 512,
        maxzoom: 14
    });
    
    // Set terrain for the map
    map.setTerrain({ source: 'mapbox-dem', exaggeration: 1.8 });
    
    // Enhanced atmospheric fog with color gradients
    map.setFog({
        'range': [0.8, 8],
        'color': ['interpolate', ['linear'], ['zoom'], 0, '#87CEEB', 12, '#E0F6FF', 18, '#ffffff'],
        'horizon-blend': ['interpolate', ['linear'], ['zoom'], 0, 0.1, 12, 0.05],
        'high-color': ['interpolate', ['linear'], ['zoom'], 0, '#245cdf', 12, '#87CEEB', 18, '#ffffff'],
        'space-color': ['interpolate', ['linear'], ['zoom'], 0, '#000428', 12, '#004e92', 18, '#87CEEB'],
        'star-intensity': ['interpolate', ['linear'], ['zoom'], 0, 0.8, 8, 0.2, 14, 0]
    });
    
    // Add sky layer for realistic atmosphere
    map.addLayer({
        id: 'sky',
        type: 'sky',
        paint: {
            'sky-type': 'atmosphere',
            'sky-atmosphere-sun': [0.0, 90.0],
            'sky-atmosphere-sun-intensity': 15,
            'sky-atmosphere-color': 'rgba(85, 151, 210, 0.5)',
            'sky-atmosphere-halo-color': 'rgba(255, 255, 255, 0.6)',
        }
    });
    
    // Add light source for 3D buildings
    map.setLight({
        intensity: 0.8,
        color: '#ffffff',
        position: [1.5, 90, 80]
    });
    
    // Enhance water appearance
    if (map.getLayer('water')) {
        map.setPaintProperty('water', 'fill-color', [
            'interpolate',
            ['linear'],
            ['zoom'],
            0, '#1e3a8a',
            8, '#2563eb', 
            12, '#3b82f6',
            16, '#60a5fa'
        ]);
        map.setPaintProperty('water', 'fill-opacity', 0.8);
    }
    
    // Load neighborhood data from JSON file
    fetch('neighborhoods.json')
        .then(response => response.json())
        .then(data => {
            console.log('Loaded neighborhood data:', data);
            addNeighborhoodData(data);
        })
        .catch(error => {
            console.error('Error loading neighborhood data:', error);
        });
});

// Smooth zoom and pan
map.dragPan.enable();
map.scrollZoom.enable();
map.doubleClickZoom.enable();
map.keyboard.enable();

// Add smooth transitions
map.on('movestart', () => {
    map.getContainer().style.cursor = 'grabbing';
});

map.on('moveend', () => {
    map.getContainer().style.cursor = '';
});

// Enhanced function to add neighborhood data with better styling
function addNeighborhoodData(geojsonData) {
    map.addSource('neighborhoods', {
        type: 'geojson',
        data: geojsonData
    });

    // Add neighborhood fill with vibrant colors
    map.addLayer({
        id: 'neighborhoods-fill',
        type: 'fill',
        source: 'neighborhoods',
        paint: {
            'fill-color': [
                'interpolate',
                ['linear'],
                ['get', 'density'],
                0, 'rgba(255, 245, 157, 0.7)',   // Light yellow
                25, 'rgba(255, 183, 77, 0.7)',   // Orange
                50, 'rgba(255, 138, 101, 0.7)',  // Coral
                100, 'rgba(240, 101, 149, 0.7)', // Pink
                200, 'rgba(177, 127, 211, 0.7)', // Purple
                400, 'rgba(129, 140, 248, 0.7)', // Blue
                800, 'rgba(52, 211, 153, 0.7)'   // Teal
            ],
            'fill-opacity': [
                'interpolate',
                ['linear'],
                ['zoom'],
                10, 0.6,
                14, 0.4,
                18, 0.2
            ]
        }
    });

    // Enhanced borders with gradient effect
    map.addLayer({
        id: 'neighborhoods-border',
        type: 'line',
        source: 'neighborhoods',
        paint: {
            'line-color': [
                'interpolate',
                ['linear'],
                ['get', 'density'],
                0, '#fbbf24',
                100, '#f59e0b',
                200, '#d97706',
                400, '#b45309'
            ],
            'line-width': [
                'interpolate',
                ['linear'],
                ['zoom'],
                10, 1,
                14, 2,
                18, 3
            ],
            'line-opacity': 0.9,
            'line-blur': 0.5
        }
    });

    // Add hover effect
    map.on('mouseenter', 'neighborhoods-fill', (e) => {
        map.getCanvasContainer().style.cursor = 'pointer';
        
        // Create enhanced popup on hover
        const popup = new mapboxgl.Popup({
            closeButton: false,
            closeOnClick: false,
            className: 'neighborhood-popup'
        })
        .setLngLat(e.lngLat)
        .setHTML(`
            <div style="
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
                padding: 12px 16px;
                background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.85));
                backdrop-filter: blur(20px);
                border-radius: 12px;
                border: 1px solid rgba(255, 255, 255, 0.2);
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
                min-width: 160px;
            ">
                <h4 style="margin: 0 0 6px 0; font-size: 15px; font-weight: 600; color: #1a202c; letter-spacing: -0.025em;">
                    ${e.features[0].properties.name || 'Neighborhood'}
                </h4>
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                    <div style="width: 8px; height: 8px; border-radius: 50%; background: linear-gradient(135deg, #667eea, #764ba2);"></div>
                    <p style="margin: 0; font-size: 12px; color: #4a5568; font-weight: 500;">
                        Density: ${e.features[0].properties.density || 'N/A'}
                    </p>
                </div>
                <p style="margin: 0; font-size: 11px; color: #718096; font-style: italic;">
                    Click to explore
                </p>
            </div>
        `)
        .addTo(map);
        
        // Store popup for removal
        map._currentPopup = popup;
    });

    map.on('mouseleave', 'neighborhoods-fill', () => {
        map.getCanvasContainer().style.cursor = '';
        
        // Remove popup
        if (map._currentPopup) {
            map._currentPopup.remove();
            map._currentPopup = null;
        }
    });
}