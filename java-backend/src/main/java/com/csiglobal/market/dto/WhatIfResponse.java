package com.csiglobal.market.dto;

/**
 * Result of a what-if analysis: the model's predicted price plus how it
 * compares to the relevant bedroom segment's average.
 */
public record WhatIfResponse(
        double predictedPrice,
        double pricePerSqft,
        String comparedSegment,
        double segmentAvgPrice,
        double differenceFromSegmentAvg,
        double percentDifference
) {}
