package com.example.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.Optional;

public class App {

    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    public static void main(String[] args) throws Exception {
        String baseUrl = resolveBaseUrl();
        HttpClient httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();

        System.out.println("Base URL: " + baseUrl);

        performGetExample(httpClient, baseUrl);
        performPostExample(httpClient, baseUrl);
    }

    private static String resolveBaseUrl() {
        String fromEnv = System.getenv("BASE_URL");
        if (fromEnv != null && !fromEnv.isBlank()) {
            return fromEnv;
        }

        Optional<String> fromProps = loadBaseUrlFromProperties();
        return fromProps.orElse("https://jsonplaceholder.typicode.com");
    }

    private static Optional<String> loadBaseUrlFromProperties() {
        try {
            Path propsPath = Path.of("src", "main", "resources", "application.properties");
            if (!Files.exists(propsPath)) {
                return Optional.empty();
            }
            String content = Files.readString(propsPath);
            for (String line : content.split("\n")) {
                String trimmed = line.trim();
                if (trimmed.startsWith("#") || trimmed.isBlank()) {
                    continue;
                }
                String[] parts = trimmed.split("=", 2);
                if (parts.length == 2 && parts[0].trim().equals("base.url")) {
                    String value = parts[1].trim();
                    if (!value.isBlank()) {
                        return Optional.of(value);
                    }
                }
            }
            return Optional.empty();
        } catch (IOException e) {
            return Optional.empty();
        }
    }

    private static void performGetExample(HttpClient httpClient, String baseUrl) throws Exception {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(baseUrl + "/posts/1"))
                .timeout(Duration.ofSeconds(15))
                .header("Accept", "application/json")
                .GET()
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

        System.out.println("GET /posts/1 -> status=" + response.statusCode());
        if (response.statusCode() >= 200 && response.statusCode() < 300) {
            JsonNode json = OBJECT_MAPPER.readTree(response.body());
            System.out.println("Title: " + json.path("title").asText());
        } else {
            System.out.println(response.body());
        }
    }

    private static void performPostExample(HttpClient httpClient, String baseUrl) throws Exception {
        JsonNode payload = OBJECT_MAPPER.createObjectNode()
                .put("title", "hello from java")
                .put("body", "this is a sample post")
                .put("userId", 101);

        String jsonString = OBJECT_MAPPER.writeValueAsString(payload);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(baseUrl + "/posts"))
                .timeout(Duration.ofSeconds(15))
                .header("Content-Type", "application/json")
                .header("Accept", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(jsonString))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

        System.out.println("POST /posts -> status=" + response.statusCode());
        if (response.statusCode() >= 200 && response.statusCode() < 300) {
            JsonNode json = OBJECT_MAPPER.readTree(response.body());
            System.out.println("Created resource id: " + json.path("id").asText());
        } else {
            System.out.println(response.body());
        }
    }
}


