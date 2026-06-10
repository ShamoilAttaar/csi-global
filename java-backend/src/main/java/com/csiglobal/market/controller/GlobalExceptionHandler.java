package com.csiglobal.market.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

/** Translates validation failures into a structured 422 response. */
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> issues = new HashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            issues.put(error.getField(), error.getDefaultMessage());
        }
        Map<String, Object> body = Map.of("error", "Validation failed", "issues", issues);
        return ResponseEntity.unprocessableEntity().body(body);
    }
}
