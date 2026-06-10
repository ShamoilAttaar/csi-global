package com.csiglobal.market;

import com.csiglobal.market.dto.WhatIfRequest;
import com.csiglobal.market.service.MlClient;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class MarketControllerTest {

    @Autowired
    MockMvc mvc;

    // Mock the ML client so tests don't need a live ML API.
    @MockBean
    MlClient mlClient;

    @Test
    void statsReturnsAggregateOverFullDataset() throws Exception {
        mvc.perform(get("/api/market/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.count").value(50))
                .andExpect(jsonPath("$.avgPrice").isNumber())
                .andExpect(jsonPath("$.medianPrice").isNumber());
    }

    @Test
    void segmentsGroupByBedrooms() throws Exception {
        mvc.perform(get("/api/market/segments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].segment").exists())
                .andExpect(jsonPath("$[0].count").isNumber());
    }

    @Test
    void distributionReturnsBuckets() throws Exception {
        mvc.perform(get("/api/market/distribution?buckets=5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(5));
    }

    @Test
    void propertiesFilterByBedrooms() throws Exception {
        mvc.perform(get("/api/market/properties?bedrooms=4&sort=price&order=desc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].bedrooms").value(4));
    }

    @Test
    void whatIfUsesModelPredictionAndComparesToSegment() throws Exception {
        when(mlClient.predict(any(WhatIfRequest.class))).thenReturn(260000.0);
        String body = """
                {"squareFootage":1550,"bedrooms":3,"bathrooms":2,"yearBuilt":1997,
                 "lotSize":6800,"distanceToCityCenter":4.1,"schoolRating":7.6}""";
        mvc.perform(post("/api/market/what-if").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.predictedPrice").value(260000.0))
                .andExpect(jsonPath("$.comparedSegment").value("3 bedrooms"));
    }

    @Test
    void whatIfRejectsInvalidInput() throws Exception {
        String body = """
                {"squareFootage":1550,"bedrooms":3,"bathrooms":2,"yearBuilt":1997,
                 "lotSize":6800,"distanceToCityCenter":4.1,"schoolRating":99}""";
        mvc.perform(post("/api/market/what-if").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.issues.schoolRating").exists());
    }
}
