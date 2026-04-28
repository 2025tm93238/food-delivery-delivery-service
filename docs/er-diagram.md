# Delivery Service — ER Diagram

**Database:** `delivery_db` (MongoDB)
**Collections:** `drivers`, `deliveries`

```mermaid
erDiagram
    DRIVERS ||--o{ DELIVERIES : "assigned to"

    DRIVERS {
        Number   driver_id    PK "unique"
        String   name         "required"
        String   phone        "required"
        String   vehicle_type "enum: BIKE | SCOOTER"
        Boolean  is_active    "default true"
    }

    DELIVERIES {
        Number   delivery_id  PK "unique"
        Number   order_id     "unique, logical ref to order-service"
        Number   driver_id    FK "logical ref to drivers.driver_id"
        String   status       "enum: ASSIGNED|PICKED_UP|IN_TRANSIT|DELIVERED|FAILED"
        Date     assigned_at
        Date     picked_at
        Date     delivered_at
    }
```

## Keys & constraints

| Collection | PK | Unique | Required | Enums |
|---|---|---|---|---|
| `drivers` | `driver_id` | `driver_id` | `driver_id`, `name`, `phone`, `vehicle_type` | `vehicle_type` |
| `deliveries` | `delivery_id` | `delivery_id`, `order_id` | `delivery_id`, `order_id`, `driver_id`, `status` | `status` |

## Integrity

- **One delivery per order:** `deliveries.order_id` is unique. Re-assigning an already-assigned order returns `DELIVERY_ALREADY_EXISTS` 409.
- **Driver availability:** a driver cannot be assigned to two **active** deliveries (`ASSIGNED`, `PICKED_UP`, `IN_TRANSIT`) simultaneously — enforced in `delivery.service.js` `assign()`.
- **Inactive drivers:** `driver.is_active = false` blocks assignment with `DRIVER_INACTIVE` 400.
- **Status machine:** `ASSIGNED → PICKED_UP → IN_TRANSIT → DELIVERED`, with `FAILED` reachable from any non-terminal state. `picked_at` and `delivered_at` are set automatically on transition.

## Business rules enforced here

- **Same-city rule:** on `POST /deliveries/assign`, delivery-service fetches the order (from order-service) and the restaurant (from restaurant-service) and rejects with `CITY_MISMATCH` 422 if `order.address_city ≠ restaurant.city` (case/whitespace-insensitive compare).

## Cross-service references (logical, no DB FK)

| Field | Owning service | Used for |
|---|---|---|
| `deliveries.order_id` | order-service | identifies the order being delivered; provides `restaurant_id` and `address_city` |

## Published facts (consumed by others)

- Delivery `status` transitions — currently consumed only internally; could be published to notification-service in future.
