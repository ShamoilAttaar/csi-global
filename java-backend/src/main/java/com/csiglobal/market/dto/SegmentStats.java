package com.csiglobal.market.dto;

/** Statistics for one market segment (e.g. "3 bedrooms" or a price band). */
public record SegmentStats(
        String segment,
        int count,
        double avgPrice,
        double avgPricePerSqft,
        double avgSquareFootage
) {}
