package com.csiglobal.market.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;

/**
 * Hypothetical property features for the "what-if" tool. Bounds mirror the
 * ML model contract so invalid scenarios are rejected with clear messages.
 */
public record WhatIfRequest(
        @Positive @DecimalMax("100000") double squareFootage,
        @Min(0) @Max(20) int bedrooms,
        @DecimalMin("0") @DecimalMax("20") double bathrooms,
        @Min(1800) @Max(2100) int yearBuilt,
        @Positive @DecimalMax("1000000") double lotSize,
        @DecimalMin("0") @DecimalMax("500") double distanceToCityCenter,
        @DecimalMin("0") @DecimalMax("10") double schoolRating
) {}
