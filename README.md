<<<<<<< HEAD

<<<<<<< HEAD
=======
>>>>>>> 27be47d282a03cbb245767bb41c633d32def5861
# Marriage Hall Booking Management System

A full-stack, enterprise-grade college mini-project built with **Java 17**, **Spring Boot 3**, **Spring Data JPA**, **Hibernate**, **MySQL**, and a responsive **Bootstrap 5 & Vanilla JavaScript** frontend.

---

## 1. Project Introduction

The **Marriage Hall Booking Management System** is a centralized digital solution designed for marriage venue operators, banquet managers, and event organizers. It streamlines venue reservations, eliminates double bookings, tracks guest capacity, manages rental revenues, and generates real-time operational reports.

This project implements a rigorous **four-layer Spring Boot enterprise architecture** adhering to SOLID principles, RESTful design standards, and comprehensive client/server-side validation.

---

## 2. Problem Statement

Traditional marriage hall booking operations rely heavily on manual registers or disjointed spreadsheets, resulting in:
- **Double Booking Conflicts:** Accidental overlapping reservations for the same venue on the same date.
- **Data Inconsistencies:** Missing guest capacities, invalid dates (past dates), and unverified rent values.
- **Lack of Real-time Visibility:** Inability to quickly query bookings by date range, capacity tiers, or status.
- **Slow Audit & Reporting:** Cumbersome manual calculations for revenue and booking statistics.

This system solves these issues through database-enforced constraints, transactional service-layer conflict detection, and an interactive real-time dashboard.

---

## 3. Project Objectives

- **Automate Venue Reservations:** Provide an intuitive dashboard to create, view, update, and cancel hall bookings.
- **Prevent Double Bookings:** Algorithmically block overlapping bookings for the same hall on the same calendar date while allowing cancelled bookings to be freed.
- **Robust Multi-Layer Validation:** Enforce strict business validations using Jakarta Bean Validation (`@Valid`) and transactional service logic.
- **Analytical Reporting:** Deliver derived Spring Data JPA queries to filter by date ranges, minimum guest capacity, and booking statuses.
- **Zero Heavy Frontend Dependencies:** Deliver a high-performance, responsive UI using standard Bootstrap 5, Vanilla JavaScript, and the modern Fetch API.

---

## 4. Technologies Used

### Backend
- **Language:** Java 17 (LTS)
- **Framework:** Spring Boot 3.2.5
- **Web Layer:** Spring Web MVC (`@RestController`, `@RequestMapping`, `@CrossOrigin`)
- **Persistence Layer:** Spring Data JPA, Hibernate 6.x
- **Validation:** Jakarta Bean Validation (`spring-boot-starter-validation`)
- **Build Tool:** Apache Maven 3.9+
- **JSON Serialization:** Jackson Databind

### Frontend
- **Markup:** HTML5 (Semantic & Accessible)
- **Styling:** CSS3, Bootstrap 5.3.3
- **Iconography:** Bootstrap Icons 1.11.3
- **Client Scripting:** Modern Vanilla JavaScript (ES6+, Async/Await)
- **HTTP Client:** Native Browser Fetch API

### Database & Environment
- **Database Engine:** MySQL 8.0+
- **Management Client:** MySQL Workbench / CLI
- **Supported IDEs:** Eclipse IDE, Visual Studio Code, IntelliJ IDEA
- **OS Compatibility:** Windows 10/11, macOS, Linux

---

## 5. System Architecture

The application adheres to a clean **Four-Layer Architecture**:

```
+-------------------------------------------------------------+
|                      PRESENTATION LAYER                     |
|  - Bootstrap 5 Responsive Dashboard (index.html, CSS, JS)   |
|  - REST Controller: MarriageHallController (/api/v1/...)    |
+-------------------------------------------------------------+
                              |
                              v  (DTOs / HTTP Request Body)
+-------------------------------------------------------------+
|                    BUSINESS LOGIC LAYER                     |
|  - Service Interface: MarriageHallService                   |
|  - Implementation: MarriageHallServiceImpl                  |
|  - Double-Booking Prevention & Date Validation Logic        |
|  - DTO <-> Entity Conversions & Transaction Management     |
+-------------------------------------------------------------+
                              |
                              v  (Entities)
+-------------------------------------------------------------+
|                      PERSISTENCE LAYER                      |
|  - Spring Data JPA Repository: MarriageHallRepository       |
|  - Derived Query Methods & Custom Query Specifications      |
|  - Hibernate ORM Mapping                                    |
+-------------------------------------------------------------+
                              |
                              v  (JDBC / SQL)
+-------------------------------------------------------------+
|                       DATABASE LAYER                        |
|  - MySQL Database: marriage_hall_db                         |
|  - Table: MarriageHallBookings (Constraints & Indexes)      |
+-------------------------------------------------------------+
```

---

## 6. Database Design

### Database Name
`marriage_hall_db`

### Table Name
`MarriageHallBookings`

### Schema Definition

| Column | Data Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| `BookingID` | `INT` | Primary Key, Auto Increment | Unique booking identifier |
| `CustomerName` | `VARCHAR(100)` | NOT NULL | Name of the primary customer (2–100 chars) |
| `HallName` | `VARCHAR(100)` | NOT NULL | Name of the booked marriage hall |
| `EventDate` | `DATE` | NOT NULL | Date of the scheduled ceremony (Future date) |
| `HallCapacity` | `INT` | NOT NULL, CHECK (> 50) | Guest seating/floating capacity |
| `RentAmount` | `DECIMAL(10,2)`| NOT NULL, CHECK (> 0) | Agreed rental charge in currency (₹) |
| `BookingStatus` | `VARCHAR(20)` | NOT NULL, CHECK (IN PENDING, CONFIRMED, CANCELLED) | Lifecycle state of the booking |

### Optimization Indexes
- `idx_hall_event_date` on `(HallName, EventDate)`
- `idx_event_date` on `EventDate`
- `idx_hall_capacity` on `HallCapacity`
- `idx_booking_status` on `BookingStatus`

---

## 7. Business Validation Rules

| Rule # | Requirement | Implementation | HTTP Error |
| :--- | :--- | :--- | :--- |
| 1 | Customer name cannot be empty | `@NotBlank`, `@Size(min=2, max=100)` | 400 Bad Request |
| 2 | Hall name cannot be empty | `@NotBlank`, `@Size(min=2, max=100)` | 400 Bad Request |
| 3 | Event date must be in the future | `@NotNull`, `@Future` & service validation | 400 Bad Request |
| 4 | Hall capacity must be greater than 50 | `@NotNull`, `@Min(value = 51)` | 400 Bad Request |
| 5 | Rent amount must be greater than zero | `@NotNull`, `@DecimalMin(value = "0.01")` | 400 Bad Request |
| 6 | Booking status must be valid | `@Pattern(regexp = "^(?i)(PENDING\|CONFIRMED\|CANCELLED)$")` | 400 Bad Request |
| 7 | Prevent double booking on same date | Derived repository query checking active bookings | **409 Conflict** |
| 8 | Exclude self-ID on update | `...AndBookingIdNot(..., id)` | **409 Conflict** |
| 9 | Resource not found | Throws `ResourceNotFoundException` | **404 Not Found** |

---

## 8. REST API Endpoints Documentation

**Base URL:** `/api/v1/hall-bookings`

### Standard CRUD Operations

| HTTP Method | Endpoint | Description | Status Code |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/hall-bookings` | Create a new marriage hall booking | `201 CREATED` |
| `GET` | `/api/v1/hall-bookings` | Retrieve all bookings list | `200 OK` |
| `GET` | `/api/v1/hall-bookings/{id}` | Retrieve booking by unique ID | `200 OK` |
| `PUT` | `/api/v1/hall-bookings/{id}` | Update existing booking by ID | `200 OK` |
| `DELETE` | `/api/v1/hall-bookings/{id}` | Delete a booking by ID | `204 NO CONTENT` |

### Specialized Report & Filter Endpoints

| HTTP Method | Endpoint | Query Parameters | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/hall-bookings/reports/dates` | `start=YYYY-MM-DD&end=YYYY-MM-DD` | Filter bookings between two dates |
| `GET` | `/api/v1/hall-bookings/reports/capacity` | `minCapacity=100` | Filter halls with capacity $\ge$ minCapacity |
| `GET` | `/api/v1/hall-bookings/reports/status` | `status=CONFIRMED` | Filter bookings by status (case-insensitive) |
| `GET` | `/api/v1/hall-bookings/search` | `keyword=query` | Search across Customer or Hall names |
| `GET` | `/api/v1/hall-bookings/reports/summary` | None | Returns total, confirmed, pending, cancelled, revenue |

### Sample JSON Payloads

#### Request Payload (`POST /api/v1/hall-bookings`)
```json
{
  "customerName": "Rajesh Kumar",
  "hallName": "Grand Palace Convention Center",
  "eventDate": "2026-12-15",
  "hallCapacity": 800,
  "rentAmount": 125000.00,
  "bookingStatus": "CONFIRMED"
}
```

#### Successful Response (`201 CREATED`)
```json
{
  "bookingId": 1,
  "customerName": "Rajesh Kumar",
  "hallName": "Grand Palace Convention Center",
  "eventDate": "2026-12-15",
  "hallCapacity": 800,
  "rentAmount": 125000.00,
  "bookingStatus": "CONFIRMED"
}
```

#### Conflict Error Response (`409 CONFLICT`)
```json
{
  "timestamp": "2026-11-22T11:00:00",
  "status": 409,
  "error": "Conflict",
  "message": "Hall 'Grand Palace Convention Center' is already booked on date 2026-12-15. Please select a different date or hall.",
  "path": "/api/v1/hall-bookings"
}
```

#### Validation Error Response (`400 BAD REQUEST`)
```json
{
  "timestamp": "2026-11-22T11:00:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed for one or more fields",
  "path": "/api/v1/hall-bookings",
  "validationErrors": {
    "hallCapacity": "Hall capacity must be greater than 50",
    "eventDate": "Event date must be in the future"
  }
}
```

---

## 9. Project Directory Structure

```
d:/marrige/
├── .mvn/
│   └── wrapper/
│       └── maven-wrapper.properties
├── database/
│   └── marriage_hall_db.sql
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/example/marriagehall/
│   │   │       ├── MarriageHallApplication.java
│   │   │       ├── config/
│   │   │       │   └── WebConfig.java
│   │   │       ├── controller/
│   │   │       │   └── MarriageHallController.java
│   │   │       ├── dto/
│   │   │       │   └── HallBookingDTO.java
│   │   │       ├── entity/
│   │   │       │   └── MarriageHallBooking.java
│   │   │       ├── exception/
│   │   │       │   ├── BookingConflictException.java
│   │   │       │   ├── ErrorResponse.java
│   │   │       │   ├── GlobalExceptionHandler.java
│   │   │       │   └── ResourceNotFoundException.java
│   │   │       ├── repository/
│   │   │       │   └── MarriageHallRepository.java
│   │   │       └── service/
│   │   │           ├── MarriageHallService.java
│   │   │           └── impl/
│   │   │               └── MarriageHallServiceImpl.java
│   │   └── resources/
│   │       ├── application.properties
│   │       └── static/
│   │           ├── css/
│   │           │   └── style.css
│   │           ├── js/
│   │           │   └── app.js
│   │           └── index.html
│   └── test/
│       └── java/
│           └── com/example/marriagehall/
│               ├── MarriageHallApplicationTests.java
│               └── MarriageHallServiceTest.java
├── .gitignore
├── mvnw.cmd
├── pom.xml
└── README.md
```

---

## 10. Step-by-Step Installation & Setup

### Prerequisites
1. **Java Development Kit (JDK 17 or higher)** installed and configured in `PATH`.
2. **MySQL Server 8.0+** running locally on port `3306`.
3. **MySQL Workbench** or MySQL CLI.
4. An IDE such as **Eclipse IDE**, **Visual Studio Code**, or **IntelliJ IDEA**.

---

### Step 1: Database Setup in MySQL Workbench
1. Open **MySQL Workbench** and connect to your local MySQL instance.
2. Open the file [database/marriage_hall_db.sql](file:///d:/marrige/database/marriage_hall_db.sql).
3. Click the **Execute (Lightning icon)** button.
4. Verify that the schema `marriage_hall_db` and table `MarriageHallBookings` are created with sample records.

Alternatively, execute via MySQL Command Line:
```bash
mysql -u root -p < database/marriage_hall_db.sql
```

---

### Step 2: Configure Database Credentials
Open [src/main/resources/application.properties](file:///d:/marrige/src/main/resources/application.properties) and confirm or modify your MySQL username and password:

```properties
spring.datasource.url=jdbc:mysql://${DB_HOST:localhost}:${DB_PORT:3306}/${DB_NAME:marriage_hall_db}?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=root
```

> **Tip:** You can also pass environment variables `DB_USERNAME` and `DB_PASSWORD` without changing the file!

---

### Step 3: Running the Application

#### Option A: Running from Eclipse IDE
1. Open Eclipse IDE.
2. Select **File** > **Import** > **Existing Maven Projects**.
3. Browse to `d:\marrige` and click **Finish**.
4. Right-click on `MarriageHallApplication.java` > **Run As** > **Java Application** (or **Spring Boot App**).

#### Option B: Running from Visual Studio Code
1. Open VS Code in `d:\marrige`.
2. Install the **Extension Pack for Java** and **Spring Boot Extension Pack**.
3. Press `F5` or click **Run** above `public static void main` in `MarriageHallApplication.java`.

#### Option C: Running from Command Prompt / PowerShell
```bash
cd d:\marrige
mvn spring-boot:run
```
*(Or use `.\mvnw.cmd spring-boot:run`)*

---

### Step 4: Accessing the Application
Once the server starts on port `8080`, open your web browser:

- **Web Dashboard:** [http://localhost:8080/](http://localhost:8080/)
- **REST API Base URL:** [http://localhost:8080/api/v1/hall-bookings](http://localhost:8080/api/v1/hall-bookings)

<<<<<<< HEAD

Live Railway Deployment
Web Dashboard: https://springbootmarriagebookingmanagementsystem-production-94c8e33e.up.railway.app/
REST API: https://springbootmarriagebookingmanagementsystem-production-94c8e33e.up.railway.app/api/v1/hall-bookings
---
=======
---
<<<<<<< HEAD
=======
## 🚀 Live Deployment

- **Live Application:** https://springbootmarriagebookingmanagementsystem-production-94c8e33e.up.railway.app/
- **Backend REST API:** https://springbootmarriagebookingmanagementsystem-production-94c8e33e.up.railway.app/api/v1/hall-bookings
- **Deployment Platform:** Railway
- **Database:** MySQL
>>>>>>> 182f76f1f22686e8e3fca7fa77cc9da30a7f1576
>>>>>>> 27be47d282a03cbb245767bb41c633d32def5861

## 11. Testing Instructions

### 1. Automated Unit & Integration Tests
Run unit tests with Maven:
```bash
mvn test
```
The included test suite (`MarriageHallServiceTest`) verifies:
- Successful booking creation.
- Prevention of duplicate double-bookings (409 Conflict).
- Handling of non-existent booking IDs (404 Not Found).
- Derived status and date filtering.

### 2. Manual Testing with cURL / Postman

#### Test 1: Fetch All Bookings
```bash
curl -X GET http://localhost:8080/api/v1/hall-bookings
```

#### Test 2: Add a Valid Booking
```bash
curl -X POST http://localhost:8080/api/v1/hall-bookings \
  -H "Content-Type: application/json" \
  -d "{\"customerName\":\"Sunil Gavaskar\",\"hallName\":\"Imperial Hall\",\"eventDate\":\"2026-12-25\",\"hallCapacity\":400,\"rentAmount\":85000.00,\"bookingStatus\":\"CONFIRMED\"}"
```
*Expected: HTTP 201 Created.*

#### Test 3: Test Duplicate Booking Prevention (Same Hall & Date)
Run the exact same command above again.
*Expected: HTTP 409 Conflict with message "Hall 'Imperial Hall' is already booked on date 2026-12-25...".*

#### Test 4: Test Validation Rules (Capacity <= 50)
```bash
curl -X POST http://localhost:8080/api/v1/hall-bookings \
  -H "Content-Type: application/json" \
  -d "{\"customerName\":\"Tester\",\"hallName\":\"Small Room\",\"eventDate\":\"2026-12-25\",\"hallCapacity\":30,\"rentAmount\":10000.00,\"bookingStatus\":\"CONFIRMED\"}"
```
*Expected: HTTP 400 Bad Request with field error "Hall capacity must be greater than 50".*

#### Test 5: Date Range Report
```bash
curl -X GET "http://localhost:8080/api/v1/hall-bookings/reports/dates?start=2026-12-01&end=2027-01-31"
```

#### Test 6: Minimum Capacity Report
```bash
curl -X GET "http://localhost:8080/api/v1/hall-bookings/reports/capacity?minCapacity=500"
```

#### Test 7: Status Report
```bash
curl -X GET "http://localhost:8080/api/v1/hall-bookings/reports/status?status=CONFIRMED"
```

---

## 12. College Evaluation Demonstration Checklist

| Feature | Lab Demonstration Step | Expected Outcome |
| :--- | :--- | :--- |
| **Dashboard Display** | Open `http://localhost:8080/` | Interactive summary cards with total, confirmed, pending, and cancelled statistics. |
| **Add Booking** | Click "Book Hall" button, fill form with future date & capacity > 50 | Instant addition, success toast, table updates without reload. |
| **Conflict Validation** | Try booking the same hall on the exact same date | Red modal alert with clear 409 Conflict message. |
| **Capacity Filter** | Enter `500` in Min Capacity and click search | Table filters only halls with $\ge 500$ capacity. |
| **Date Filter** | Select date range and click "Filter Dates" | Only bookings within the window are shown. |
| **Quick Presets** | Click "Next 30 Days" or "500+ Guests" buttons | Table instantly updates via Spring Data derived queries. |
| **Edit Booking** | Click yellow pencil icon, modify status or rent, click update | Modal prefilled, updates saved to MySQL, table reflects changes. |
| **Delete Booking** | Click red trash icon, review confirmation modal, click Delete | HTTP 204 received, record removed from database, dashboard counters update. |
<<<<<<< HEAD
=======
# spring_boot_marriage_booking_management_system
>>>>>>> bbd16a02a941a1cc705b5fb1099ee1a060db5608



<img width="1916" height="912" alt="API_guide" src="https://github.com/user-attachments/assets/718381aa-f518-427d-9687-edda11635c38" />

<img width="995" height="662" alt="GET" src="https://github.com/user-attachments/assets/c02728b4-05cd-4c7e-8a34-3c3573434f80" />
<img width="1005" height="915" alt="PUT" src="https://github.com/user-attachments/assets/10794642-9d44-4f87-966e-71898ff63925" />

<img width="1316" height="686" alt="dashboard" src="https://github.com/user-attachments/assets/4a6b0947-7834-47dd-8d2a-f62032ca13f6" />

=======
>>>>>>> 27be47d282a03cbb245767bb41c633d32def5861
