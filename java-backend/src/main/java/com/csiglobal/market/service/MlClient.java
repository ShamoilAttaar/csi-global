package com.csiglobal.market.service;

import com.csiglobal.market.dto.WhatIfRequest;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Map;

/**
 * Client for the Task 1 ML API. Predictions are cached (Caffeine) keyed by the
 * feature set, so repeated what-if scenarios are served without re-calling the
 * model — satisfying the caching requirement for App 2.
 */
@Service
public class MlClient {

    private final RestClient mlApiClient;

    public MlClient(RestClient mlApiClient) {
        this.mlApiClient = mlApiClient;
    }

    /** Predict a price for a hypothetical property. Cached by the request. */
    @Cacheable(value = "predictions", key = "#request")
    public double predict(WhatIfRequest request) {
        Map<String, Object> features = Map.of(
                "square_footage", request.squareFootage(),
                "bedrooms", request.bedrooms(),
                "bathrooms", request.bathrooms(),
                "year_built", request.yearBuilt(),
                "lot_size", request.lotSize(),
                "distance_to_city_center", request.distanceToCityCenter(),
                "school_rating", request.schoolRating()
        );
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> body = mlApiClient.post()
                    .uri("/predict/single")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(features)
                    .retrieve()
                    .body(Map.class);
            if (body == null || body.get("predicted_price") == null) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "ML API returned no prediction");
            }
            return ((Number) body.get("predicted_price")).doubleValue();
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Could not reach ML API: " + e.getMessage());
        }
    }

    /** Proxy the model coefficients/metrics. */
    @SuppressWarnings("unchecked")
    public Map<String, Object> modelInfo() {
        try {
            return mlApiClient.get().uri("/model-info").retrieve().body(Map.class);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Could not reach ML API: " + e.getMessage());
        }
    }

    /** True if the ML API health endpoint responds ok. */
    public boolean isMlApiUp() {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> body = mlApiClient.get().uri("/health").retrieve().body(Map.class);
            return body != null && "ok".equals(body.get("status"));
        } catch (Exception e) {
            return false;
        }
    }

    /** Exposed for tests / introspection. */
    public List<String> featureOrder() {
        return List.of("square_footage", "bedrooms", "bathrooms", "year_built",
                "lot_size", "distance_to_city_center", "school_rating");
    }
}
