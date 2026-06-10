package com.csiglobal.market.service;

import com.csiglobal.market.dto.*;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

/**
 * Computes market analytics over the housing dataset. Aggregate computations
 * (overall stats, segments, distribution) are cached since the dataset is
 * static; only filtered queries — which vary by parameters — run on demand.
 */
@Service
public class MarketAnalysisService {

    private final DatasetService dataset;
    private final MlClient mlClient;

    public MarketAnalysisService(DatasetService dataset, MlClient mlClient) {
        this.dataset = dataset;
        this.mlClient = mlClient;
    }

    /** Overall aggregate statistics across the whole dataset. */
    @Cacheable("marketStats")
    public MarketStats overallStats() {
        return computeStats(dataset.getAll());
    }

    /** Segment statistics grouped by bedroom count. */
    @Cacheable(value = "segments", key = "'bedrooms'")
    public List<SegmentStats> segmentsByBedrooms() {
        Map<Integer, List<Property>> grouped = dataset.getAll().stream()
                .collect(Collectors.groupingBy(Property::bedrooms, TreeMap::new, Collectors.toList()));
        return grouped.entrySet().stream()
                .map(e -> {
                    MarketStats s = computeStats(e.getValue());
                    String label = e.getKey() + (e.getKey() == 1 ? " bedroom" : " bedrooms");
                    return new SegmentStats(label, s.count(), s.avgPrice(), s.avgPricePerSqft(),
                            s.avgSquareFootage());
                })
                .toList();
    }

    /** Price-distribution histogram with the given number of buckets. */
    @Cacheable(value = "distribution", key = "#buckets")
    public List<PriceBucket> priceDistribution(int buckets) {
        List<Property> all = dataset.getAll();
        if (all.isEmpty()) return List.of();
        double min = all.stream().mapToDouble(Property::price).min().orElse(0);
        double max = all.stream().mapToDouble(Property::price).max().orElse(0);
        double width = (max - min) / buckets;
        if (width <= 0) width = 1;

        List<PriceBucket> result = new java.util.ArrayList<>();
        for (int i = 0; i < buckets; i++) {
            double start = min + i * width;
            double end = (i == buckets - 1) ? max : start + width;
            final double s = start, en = end;
            final boolean last = (i == buckets - 1);
            long count = all.stream()
                    .filter(p -> p.price() >= s && (last ? p.price() <= en : p.price() < en))
                    .count();
            result.add(new PriceBucket(
                    "$%dk–%dk".formatted(Math.round(start / 1000), Math.round(end / 1000)),
                    Math.round(start), Math.round(end), (int) count));
        }
        return result;
    }

    /** Filtered and sorted property query. Not cached (varies by params). */
    public List<Property> query(PropertyQuery q) {
        Comparator<Property> comparator = comparatorFor(q.sort());
        if ("desc".equalsIgnoreCase(q.order())) {
            comparator = comparator.reversed();
        }
        return dataset.getAll().stream()
                .filter(p -> q.bedrooms() == null || p.bedrooms() == q.bedrooms())
                .filter(p -> q.minPrice() == null || p.price() >= q.minPrice())
                .filter(p -> q.maxPrice() == null || p.price() <= q.maxPrice())
                .filter(p -> q.minYear() == null || p.yearBuilt() >= q.minYear())
                .filter(p -> q.maxYear() == null || p.yearBuilt() <= q.maxYear())
                .sorted(comparator)
                .toList();
    }

    /** What-if analysis: predict price and compare to the bedroom segment average. */
    public WhatIfResponse whatIf(WhatIfRequest request) {
        double predicted = mlClient.predict(request);
        List<Property> segment = dataset.getAll().stream()
                .filter(p -> p.bedrooms() == request.bedrooms())
                .toList();
        double segmentAvg = segment.isEmpty()
                ? overallStats().avgPrice()
                : segment.stream().mapToDouble(Property::price).average().orElse(0);
        String segmentLabel = request.bedrooms()
                + (request.bedrooms() == 1 ? " bedroom" : " bedrooms");
        double diff = predicted - segmentAvg;
        double pct = segmentAvg != 0 ? (diff / segmentAvg) * 100 : 0;
        double ppsf = request.squareFootage() > 0 ? predicted / request.squareFootage() : 0;
        return new WhatIfResponse(
                round(predicted), round(ppsf), segmentLabel,
                round(segmentAvg), round(diff), round(pct));
    }

    public Map<String, Object> modelInfo() {
        return mlClient.modelInfo();
    }

    public boolean mlApiUp() {
        return mlClient.isMlApiUp();
    }

    // --- helpers ---

    private Comparator<Property> comparatorFor(String sort) {
        return switch (sort == null ? "price" : sort) {
            case "squareFootage" -> Comparator.comparingDouble(Property::squareFootage);
            case "bedrooms" -> Comparator.comparingInt(Property::bedrooms);
            case "yearBuilt" -> Comparator.comparingInt(Property::yearBuilt);
            case "pricePerSqft" -> Comparator.comparingDouble(Property::pricePerSqft);
            case "schoolRating" -> Comparator.comparingDouble(Property::schoolRating);
            default -> Comparator.comparingDouble(Property::price);
        };
    }

    private MarketStats computeStats(List<Property> props) {
        if (props.isEmpty()) {
            return new MarketStats(0, 0, 0, 0, 0, 0, 0, 0, 0);
        }
        double[] prices = props.stream().mapToDouble(Property::price).sorted().toArray();
        double avgPrice = avg(props, Property::price);
        double median = median(prices);
        double minPrice = prices[0];
        double maxPrice = prices[prices.length - 1];
        double avgPpsf = avg(props, Property::pricePerSqft);
        double avgSqft = avg(props, Property::squareFootage);
        double avgYear = avg(props, p -> (double) p.yearBuilt());
        double avgSchool = avg(props, Property::schoolRating);
        return new MarketStats(props.size(), round(avgPrice), round(median), round(minPrice),
                round(maxPrice), round(avgPpsf), round(avgSqft), round(avgYear), round(avgSchool));
    }

    private interface ToDouble { double apply(Property p); }

    private double avg(List<Property> props, ToDouble fn) {
        return props.stream().mapToDouble(fn::apply).average().orElse(0);
    }

    private static double median(double[] sorted) {
        int n = sorted.length;
        if (n == 0) return 0;
        return (n % 2 == 0) ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2.0 : sorted[n / 2];
    }

    private static double round(double v) {
        return Math.round(v * 100.0) / 100.0;
    }

    /** Query parameters for filtered property listings. */
    public record PropertyQuery(
            Integer bedrooms,
            Double minPrice,
            Double maxPrice,
            Integer minYear,
            Integer maxYear,
            String sort,
            String order
    ) {}
}
