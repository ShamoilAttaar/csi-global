package com.csiglobal.market.dto;

/** A single property row from the housing dataset. */
public record Property(
        int id,
        double squareFootage,
        int bedrooms,
        double bathrooms,
        int yearBuilt,
        double lotSize,
        double distanceToCityCenter,
        double schoolRating,
        double price
) {
    /** Convenience: price per square foot. */
    public double pricePerSqft() {
        return squareFootage > 0 ? price / squareFootage : 0;
    }
}
