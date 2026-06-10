package com.csiglobal.market.controller;

import com.csiglobal.market.dto.*;
import com.csiglobal.market.service.MarketAnalysisService;
import com.csiglobal.market.service.MarketAnalysisService.PropertyQuery;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST API for App 2 — Property Market Analysis.
 *
 * Endpoints:
 *   GET  /api/health            service + ML API status
 *   GET  /api/market/stats      overall aggregate statistics
 *   GET  /api/market/segments   per-bedroom segment statistics
 *   GET  /api/market/distribution  price histogram
 *   GET  /api/market/properties filtered + sorted property listing
 *   POST /api/market/what-if    ML-backed what-if analysis
 *   GET  /api/market/model-info proxied model coefficients/metrics
 */
@RestController
@RequestMapping("/api")
public class MarketController {

    private final MarketAnalysisService service;

    public MarketController(MarketAnalysisService service) {
        this.service = service;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "ok",
                "ml_api", service.mlApiUp() ? "up" : "down",
                "version", "1.0.0"
        );
    }

    @GetMapping("/market/stats")
    public MarketStats stats() {
        return service.overallStats();
    }

    @GetMapping("/market/segments")
    public List<SegmentStats> segments() {
        return service.segmentsByBedrooms();
    }

    @GetMapping("/market/distribution")
    public List<PriceBucket> distribution(@RequestParam(defaultValue = "8") int buckets) {
        return service.priceDistribution(Math.clamp(buckets, 2, 30));
    }

    @GetMapping("/market/properties")
    public List<Property> properties(
            @RequestParam(required = false) Integer bedrooms,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Integer minYear,
            @RequestParam(required = false) Integer maxYear,
            @RequestParam(defaultValue = "price") String sort,
            @RequestParam(defaultValue = "asc") String order
    ) {
        return service.query(new PropertyQuery(bedrooms, minPrice, maxPrice, minYear, maxYear, sort, order));
    }

    @PostMapping("/market/what-if")
    public WhatIfResponse whatIf(@Valid @RequestBody WhatIfRequest request) {
        return service.whatIf(request);
    }

    @GetMapping("/market/model-info")
    public Map<String, Object> modelInfo() {
        return service.modelInfo();
    }
}
