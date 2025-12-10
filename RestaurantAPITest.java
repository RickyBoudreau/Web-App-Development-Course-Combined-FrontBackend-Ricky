import java.io.*;
import java.net.*;
import java.net.http.*;
import java.net.http.HttpResponse.BodyHandlers;
import java.nio.charset.StandardCharsets;
import java.util.Scanner;

/**
 * Standalone API Test Runner for FrontDash Backend
 * Run with: java RestaurantAPITest.java
 */
public class RestaurantAPITest {
    
    private static final String BASE_URL = "http://localhost:8080/api";
    private static final HttpClient client = HttpClient.newHttpClient();
    private static int testsPassed = 0;
    private static int testsFailed = 0;
    
    private static final String EXISTING_RESTAURANT_ID = "rest-001";
    private static final String EXISTING_MENU_ITEM_ID = "mi-001";
    
    public static void main(String[] args) {
        System.out.println("Starting FrontDash API Integration Tests");
        System.out.println("Target: " + BASE_URL);
        System.out.println("=" .repeat(60));
        
        try {
            if (!isServerReachable()) {
                System.err.println("Spring Boot application is not running on " + BASE_URL);
                System.err.println("Please start your Spring Boot app first with: mvn spring-boot:run");
                return;
            }
            
            System.out.println("Backend server is reachable");
            
            testBasicConnectivity();
            testRestaurantEndpoints();
            testMenuEndpoints();
            testWithdrawalEndpoints();
            testStatisticsEndpoint();
            
            printTestSummary();
            
        } catch (Exception e) {
            System.err.println("Test runner failed: " + e.getMessage());
        }
    }
    
    private static void testBasicConnectivity() {
        printTestHeader("Basic Connectivity Tests");
        
        testGet("/test/hello", "Backend is working", "Hello endpoint");
        testGet("/test/db-test", "Database connection", "DB test endpoint");
        testGet("/test/controllers", "controllers are properly configured", "Controllers endpoint");
    }
    
    private static void testRestaurantEndpoints() {
        printTestHeader("Restaurant Endpoint Tests");
        
        testGet("/restaurants/" + EXISTING_RESTAURANT_ID, "restaurantName", "Get restaurant by ID");
        testGet("/restaurants/" + EXISTING_RESTAURANT_ID + "/settings", "restaurant", "Get restaurant settings");
        testGet("/restaurants/" + EXISTING_RESTAURANT_ID + "/hours", "hoursId", "Get operating hours");
        
        String contactJson = "{\"phone\":\"555-UPDATED-PHONE\",\"email\":\"updated@test.com\",\"contactPerson\":\"Updated Contact\"}";
        testPut("/restaurants/" + EXISTING_RESTAURANT_ID + "/contact-info", contactJson, "restaurantId", "Update contact info");
    }
    
    private static void testMenuEndpoints() {
        printTestHeader("Menu Endpoint Tests");
        
        testGet("/menu/restaurant/" + EXISTING_RESTAURANT_ID, "menuItemId", "Get menu by restaurant");
        testGet("/menu/" + EXISTING_MENU_ITEM_ID, "menuItemId", "Get specific menu item");
        testGet("/menu/restaurant/" + EXISTING_RESTAURANT_ID + "/categories", "Pizza", "Get categories");
        
        String newMenuItemJson = "{\"menuItemId\":\"test-cmd-menu-001\",\"category\":\"Test Category\",\"foodName\":\"CMD Test Item\",\"foodDescription\":\"Created by command line test\",\"price\":9.99,\"isAvailable\":true,\"allergens\":\"Fish\"}";
        testPost("/menu/restaurant/" + EXISTING_RESTAURANT_ID, newMenuItemJson, "menuItemId", "Create menu item");
        testPatch("/menu/test-cmd-menu-001/availability", "", "menuItemId", "Toggle availability");
        testDelete("/menu/test-cmd-menu-001", "deleted successfully", "Delete menu item");
    }
    
    private static void testWithdrawalEndpoints() {
        printTestHeader("Withdrawal Endpoint Tests");
        
        testGet("/withdrawals/restaurant/" + EXISTING_RESTAURANT_ID + "/status", "status", "Check withdrawal status");
        
        String withdrawalJson = "{\"description\":\"CMD test withdrawal request\"}";
        // FIXED: Changed from "withdrawStatus" to "restaurantId"
        testPost("/withdrawals/restaurant/" + EXISTING_RESTAURANT_ID + "/request", withdrawalJson, "restaurantId", "Create withdrawal request");
        testGet("/withdrawals/restaurant/" + EXISTING_RESTAURANT_ID + "/has-pending", "hasPending", "Check pending status");
        // FIXED: Changed from "withdrawStatus" to "restaurantId"  
        testDelete("/withdrawals/restaurant/" + EXISTING_RESTAURANT_ID + "/request", "restaurantId", "Cancel withdrawal request");
    }
    
    private static void testStatisticsEndpoint() {
        printTestHeader("Statistics Endpoint Tests");
        // FIXED: Changed from "totalRevenue" to "revenue"
        testGet("/statistics/restaurant/" + EXISTING_RESTAURANT_ID, "revenue", "Get restaurant statistics");
    }
    
    // ========== HTTP CLIENT METHODS ==========
    
    private static void testGet(String endpoint, String expectedContent, String testName) {
        try {
            HttpRequest request = createRequest(endpoint).GET().build();
            HttpResponse<String> response = client.send(request, BodyHandlers.ofString());
            
            if (response.statusCode() == 200 && response.body().contains(expectedContent)) {
                printSuccess("GET " + testName);
                testsPassed++;
            } else {
                printFailure("GET " + testName, response.statusCode(), getShortResponse(response.body()));
                testsFailed++;
            }
            
        } catch (Exception e) {
            printError("GET " + testName, e.getMessage());
            testsFailed++;
        }
    }
    
    private static void testPost(String endpoint, String jsonBody, String expectedContent, String testName) {
        try {
            HttpRequest request = createRequest(endpoint)
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();
            
            HttpResponse<String> response = client.send(request, BodyHandlers.ofString());
            
            if ((response.statusCode() == 200 || response.statusCode() == 201) && 
                response.body().contains(expectedContent)) {
                printSuccess("POST " + testName);
                testsPassed++;
            } else {
                printFailure("POST " + testName, response.statusCode(), getShortResponse(response.body()));
                testsFailed++;
            }
            
        } catch (Exception e) {
            printError("POST " + testName, e.getMessage());
            testsFailed++;
        }
    }
    
    private static void testPut(String endpoint, String jsonBody, String expectedContent, String testName) {
        try {
            HttpRequest request = createRequest(endpoint)
                .PUT(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();
            
            HttpResponse<String> response = client.send(request, BodyHandlers.ofString());
            
            if (response.statusCode() == 200 && response.body().contains(expectedContent)) {
                printSuccess("PUT " + testName);
                testsPassed++;
            } else {
                printFailure("PUT " + testName, response.statusCode(), getShortResponse(response.body()));
                testsFailed++;
            }
            
        } catch (Exception e) {
            printError("PUT " + testName, e.getMessage());
            testsFailed++;
        }
    }
    
    private static void testPatch(String endpoint, String jsonBody, String expectedContent, String testName) {
        try {
            HttpRequest request = createRequest(endpoint)
                .method("PATCH", HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();
            
            HttpResponse<String> response = client.send(request, BodyHandlers.ofString());
            
            if (response.statusCode() == 200 && response.body().contains(expectedContent)) {
                printSuccess("PATCH " + testName);
                testsPassed++;
            } else {
                printFailure("PATCH " + testName, response.statusCode(), getShortResponse(response.body()));
                testsFailed++;
            }
            
        } catch (Exception e) {
            printError("PATCH " + testName, e.getMessage());
            testsFailed++;
        }
    }
    
    private static void testDelete(String endpoint, String expectedContent, String testName) {
        try {
            HttpRequest request = createRequest(endpoint).DELETE().build();
            HttpResponse<String> response = client.send(request, BodyHandlers.ofString());
            
            if (response.statusCode() == 200 && response.body().contains(expectedContent)) {
                printSuccess("DELETE " + testName);
                testsPassed++;
            } else {
                printFailure("DELETE " + testName, response.statusCode(), getShortResponse(response.body()));
                testsFailed++;
            }
            
        } catch (Exception e) {
            printError("DELETE " + testName, e.getMessage());
            testsFailed++;
        }
    }
    
    // ========== HELPER METHODS ==========
    
    private static HttpRequest.Builder createRequest(String endpoint) {
        return HttpRequest.newBuilder()
            .uri(URI.create(BASE_URL + endpoint))
            .header("Content-Type", "application/json")
            .header("User-Agent", "FrontDash-CMD-Test/1.0")
            .timeout(java.time.Duration.ofSeconds(10));
    }
    
    private static String getShortResponse(String body) {
        if (body == null || body.length() <= 80) {
            return body;
        }
        return body.substring(0, 80) + "...";
    }
    
    private static void printSuccess(String testName) {
        System.out.println("PASS: " + testName);
    }
    
    private static void printFailure(String testName, int statusCode, String shortResponse) {
        System.out.println("FAIL: " + testName);
        System.out.println("      Status: " + statusCode + " | Response: " + shortResponse);
    }
    
    private static void printError(String testName, String error) {
        System.out.println("FAIL: " + testName);
        System.out.println("      Error: " + error);
    }
    
    private static void printTestHeader(String title) {
        System.out.println("\n" + title);
        System.out.println("-".repeat(50));
    }
    
    private static void printTestSummary() {
        System.out.println("\n" + "=".repeat(60));
        System.out.println("TEST SUMMARY");
        System.out.println("=".repeat(60));
        System.out.println("Tests Passed: " + testsPassed);
        System.out.println("Tests Failed: " + testsFailed);
        System.out.println("Total Tests:  " + (testsPassed + testsFailed));
        
        if (testsFailed == 0) {
            System.out.println("\nALL TESTS PASSED! Your backend API is working correctly.");
        } else {
            System.out.println("\nSome tests failed. Check the responses above for details.");
        }
    }
    
    private static boolean isServerReachable() {
        try {
            HttpRequest request = createRequest("/test/hello")
                .timeout(java.time.Duration.ofSeconds(5))
                .GET()
                .build();
            
            HttpResponse<String> response = client.send(request, BodyHandlers.ofString());
            return response.statusCode() == 200;
        } catch (Exception e) {
            return false;
        }
    }
}