# GarageGo ER Diagram

```mermaid
erDiagram
    USER ||--o{ VEHICLE : owns
    USER ||--o{ BOOKING : creates
    VEHICLE ||--o{ BOOKING : is_booked_for
    SERVICE ||--o{ BOOKING : selected_for

    USER {
      ObjectId _id PK
      string name
      string email UK
      string password_hash
      enum role
      string refreshTokenHash
    }
    VEHICLE {
      ObjectId _id PK
      ObjectId owner FK
      string registrationNumber
      string make
      string model
      int year
      enum fuelType
    }
    SERVICE {
      ObjectId _id PK
      string name UK
      string description
      number price
      int durationMinutes
      boolean active
    }
    BOOKING {
      ObjectId _id PK
      ObjectId owner FK
      ObjectId vehicle FK
      ObjectId service FK
      date slotAt
      enum status
      number priceAtBooking
      array statusHistory
    }
```

`User` has a one-to-many relationship with `Vehicle` and `Booking`. Each `Booking` references one `Vehicle` and one `Service`. `priceAtBooking` preserves the quoted price at the time of booking.
