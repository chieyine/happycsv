---
title: "Convert CSV Latitude and Longitude to GeoJSON"
description: "Convert latitude and longitude columns into GeoJSON point features for maps, GIS software, and location-data workflows."
date: 2026-08-11
author: Chieyine Nelson
keywords: csv to geojson, latitude longitude geojson, convert coordinates csv, csv map data
---

# Convert CSV Latitude and Longitude to GeoJSON

If a CSV contains latitude and longitude, each row can become a GeoJSON Point feature. Use [CSV to GeoJSON](/tool/csv-to-geojson/) and choose the coordinate columns or let the tool detect common names such as `latitude`, `lat`, `longitude`, and `lng`.

The output uses the GeoJSON coordinate order `[longitude, latitude]`, while the original non-coordinate columns become feature properties. Rows with invalid coordinates are skipped and the result reports how many features were created.

For the reverse workflow, use [GeoJSON to CSV](/tool/geojson-to-csv/).
