package com.csiglobal.market.service;

import com.csiglobal.market.dto.Property;
import jakarta.annotation.PostConstruct;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Loads the housing dataset once at startup and holds it in memory. All other
 * services read from the immutable list this exposes.
 */
@Service
public class DatasetService {

    private static final Logger log = LoggerFactory.getLogger(DatasetService.class);
    private static final String BOM = "﻿";

    private final ResourceLoader resourceLoader;

    @Value("${dataset.path}")
    private String datasetPath;

    private List<Property> properties = List.of();

    public DatasetService(ResourceLoader resourceLoader) {
        this.resourceLoader = resourceLoader;
    }

    @PostConstruct
    void load() {
        Resource resource = resourceLoader.getResource(datasetPath);
        List<Property> loaded = new ArrayList<>();
        try (InputStream in = resource.getInputStream();
             BufferedReader reader = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) {

            CSVFormat format = CSVFormat.DEFAULT.builder()
                    .setHeader()
                    .setSkipHeaderRecord(true)
                    .setIgnoreSurroundingSpaces(true)
                    .build();

            try (CSVParser parser = CSVParser.parse(reader, format)) {
                for (CSVRecord r : parser) {
                    loaded.add(new Property(
                            (int) parseDouble(get(r, "id")),
                            parseDouble(get(r, "square_footage")),
                            (int) parseDouble(get(r, "bedrooms")),
                            parseDouble(get(r, "bathrooms")),
                            (int) parseDouble(get(r, "year_built")),
                            parseDouble(get(r, "lot_size")),
                            parseDouble(get(r, "distance_to_city_center")),
                            parseDouble(get(r, "school_rating")),
                            parseDouble(get(r, "price"))
                    ));
                }
            }
            this.properties = Collections.unmodifiableList(loaded);
            log.info("Loaded {} properties from {}", properties.size(), datasetPath);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to load dataset from " + datasetPath, e);
        }
    }

    /** Read a column, tolerating a UTF-8 BOM on the first header (e.g. "﻿id"). */
    private static String get(CSVRecord r, String column) {
        if (r.isMapped(column)) {
            return r.get(column);
        }
        return r.get(BOM + column);
    }

    private static double parseDouble(String value) {
        return Double.parseDouble(value.trim());
    }

    public List<Property> getAll() {
        return properties;
    }
}
