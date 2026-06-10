package com.csiglobal.market.dto;

/** One bucket of a price-distribution histogram. */
public record PriceBucket(
        String label,
        double rangeStart,
        double rangeEnd,
        int count
) {}
