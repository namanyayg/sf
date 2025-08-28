const fs = require('fs');
const csv = require('csv-parser');

// Function to parse WKT MULTIPOLYGON format
function parseWKT(wkt) {
    // Remove MULTIPOLYGON wrapper and extract coordinates
    const coordMatch = wkt.match(/MULTIPOLYGON\s*\(\(\(([^)]+)\)\)\)/);
    if (!coordMatch) return null;
    
    const coordString = coordMatch[1];
    const polygons = [];
    
    // Split by multiple closing parentheses to handle complex polygons
    const parts = coordString.split(/\)\s*,\s*\(/);
    
    parts.forEach(part => {
        // Clean up the part and split by commas
        const cleanPart = part.replace(/[()]/g, '').trim();
        const coordPairs = cleanPart.split(',').map(pair => pair.trim());
        
        const polygon = [];
        coordPairs.forEach(pair => {
            const [lng, lat] = pair.split(/\s+/).map(Number);
            if (!isNaN(lng) && !isNaN(lat)) {
                polygon.push([lng, lat]);
            }
        });
        
        if (polygon.length > 0) {
            polygons.push(polygon);
        }
    });
    
    return polygons;
}

// Function to calculate synthetic density based on polygon area
function calculateDensity(coordinates) {
    // Simple area calculation using shoelace formula
    let area = 0;
    if (coordinates.length > 0) {
        const coords = coordinates[0]; // First polygon
        for (let i = 0; i < coords.length - 1; i++) {
            area += coords[i][0] * coords[i + 1][1];
            area -= coords[i + 1][0] * coords[i][1];
        }
        area = Math.abs(area) / 2;
    }
    
    // Convert to density value (0-800 range)
    // Scale the area to fit our density range
    const density = Math.min(800, Math.max(0, Math.floor(area * 1000000)));
    return density;
}

// Main processing function
function processCSV() {
    const results = [];
    const features = [];
    
    fs.createReadStream('neighbourhoods.csv')
        .pipe(csv())
        .on('data', (row) => {
            const { the_geom, link, name } = row;
            
            // Parse the WKT geometry
            const coordinates = parseWKT(the_geom);
            if (!coordinates || coordinates.length === 0) {
                console.warn(`Warning: Could not parse geometry for ${name}`);
                return;
            }
            
            // Calculate density
            const density = calculateDensity(coordinates);
            
            // Create GeoJSON feature
            const feature = {
                type: "Feature",
                geometry: {
                    type: "MultiPolygon",
                    coordinates: [coordinates] // Wrap in array for MultiPolygon
                },
                properties: {
                    name: name || "Unknown",
                    url: link || "",
                    density: density
                }
            };
            
            features.push(feature);
        })
        .on('end', () => {
            // Create GeoJSON FeatureCollection
            const geojson = {
                type: "FeatureCollection",
                features: features
            };
            
            // Write to file
            fs.writeFileSync('neighborhoods.json', JSON.stringify(geojson, null, 2));
            console.log(`Processed ${features.length} neighborhoods`);
            console.log('Output written to neighborhoods.json');
            
            // Validate structure
            console.log('\nValidating GeoJSON structure...');
            console.log(`Type: ${geojson.type}`);
            console.log(`Features count: ${geojson.features.length}`);
            
            if (geojson.features.length > 0) {
                const sample = geojson.features[0];
                console.log(`Sample feature type: ${sample.type}`);
                console.log(`Sample geometry type: ${sample.geometry.type}`);
                console.log(`Sample properties:`, sample.properties);
                console.log(`Sample coordinates length: ${sample.geometry.coordinates[0].length}`);
            }
        })
        .on('error', (error) => {
            console.error('Error processing CSV:', error);
        });
}

// Run the processor
processCSV();
