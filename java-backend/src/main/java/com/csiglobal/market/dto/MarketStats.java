package com.csiglobal.market.dto;

/** Aggregate market statistics over a set of properties. */
public record MarketStats(
        int count,
        double avgPrice,
        double medianPrice,
        double minPrice,
        double maxPrice,
        double avgPricePerSqft,
        double avgSquareFootage,
        double avgYearBuilt,
        double avgSchoolRating
) {}
