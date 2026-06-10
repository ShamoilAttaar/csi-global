package com.csiglobal.market;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

/**
 * App 2 backend — Property Market Analysis.
 *
 * Loads the housing dataset, exposes aggregate market statistics and filtered
 * property data, and integrates with the Task 1 ML API for "what-if" analysis.
 * Caching is enabled (Caffeine) for aggregate computations and ML predictions.
 */
@SpringBootApplication
@EnableCaching
public class MarketAnalysisApplication {
    public static void main(String[] args) {
        SpringApplication.run(MarketAnalysisApplication.class, args);
    }
}
