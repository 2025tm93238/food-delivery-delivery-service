require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });
const connectDB = require("../src/config/db");
const Driver = require("../src/models/Driver");
const Delivery = require("../src/models/Delivery");

// ── Generated drivers data ──────────────────────────────────────────────────
const DRIVERS = [
  { driver_id: 1,  name: "Vikram Nair",     phone: "9812345670", vehicle_type: "BIKE",    is_active: true  },
  { driver_id: 2,  name: "Suresh Kumar",    phone: "9823456781", vehicle_type: "SCOOTER", is_active: true  },
  { driver_id: 3,  name: "Ravi Shankar",    phone: "9834567892", vehicle_type: "BIKE",    is_active: true  },
  { driver_id: 4,  name: "Amit Pandey",     phone: "9845678903", vehicle_type: "SCOOTER", is_active: true  },
  { driver_id: 5,  name: "Deepak Yadav",    phone: "9856789014", vehicle_type: "BIKE",    is_active: true  },
  { driver_id: 6,  name: "Ajay Mishra",     phone: "9867890125", vehicle_type: "SCOOTER", is_active: true  },
  { driver_id: 7,  name: "Sanjay Gupta",    phone: "9878901236", vehicle_type: "BIKE",    is_active: true  },
  { driver_id: 8,  name: "Ramesh Tiwari",   phone: "9889012347", vehicle_type: "SCOOTER", is_active: false },
  { driver_id: 9,  name: "Ganesh Patel",    phone: "9890123458", vehicle_type: "BIKE",    is_active: true  },
  { driver_id: 10, name: "Harish Verma",    phone: "9901234569", vehicle_type: "SCOOTER", is_active: true  },
  { driver_id: 11, name: "Mahesh Singh",    phone: "9912345670", vehicle_type: "BIKE",    is_active: true  },
  { driver_id: 12, name: "Naresh Joshi",    phone: "9923456781", vehicle_type: "SCOOTER", is_active: false },
  { driver_id: 13, name: "Dinesh Rao",      phone: "9934567892", vehicle_type: "BIKE",    is_active: true  },
  { driver_id: 14, name: "Santosh Reddy",   phone: "9945678903", vehicle_type: "SCOOTER", is_active: true  },
  { driver_id: 15, name: "Lokesh Mehta",    phone: "9956789014", vehicle_type: "BIKE",    is_active: true  },
];

// ── Orders derived from ofd_orders.csv ─────────────────────────────────────
// Only DELIVERED and DISPATCHED orders get delivery records
const DELIVERED_ORDERS = [
  { order_id: 6,   created_at: "2023-11-14 22:07:39" },
  { order_id: 9,   created_at: "2023-11-30 09:11:56" },
  { order_id: 13,  created_at: "2023-10-10 00:52:00" },
  { order_id: 14,  created_at: "2025-05-29 23:10:22" },
  { order_id: 19,  created_at: "2024-04-02 20:58:45" },
  { order_id: 28,  created_at: "2023-11-18 10:41:16" },
  { order_id: 31,  created_at: "2022-11-03 16:55:47" },
  { order_id: 43,  created_at: "2022-03-06 00:43:00" },
  { order_id: 48,  created_at: "2023-06-10 03:19:25" },
  { order_id: 60,  created_at: "2025-05-23 20:46:27" },
  { order_id: 75,  created_at: "2022-02-23 06:18:59" },
  { order_id: 90,  created_at: "2024-09-15 15:02:51" },
  { order_id: 102, created_at: "2023-05-05 21:03:26" },
  { order_id: 105, created_at: "2023-08-11 06:19:14" },
  { order_id: 107, created_at: "2024-09-11 23:45:10" },
  { order_id: 108, created_at: "2025-06-01 02:02:23" },
  { order_id: 111, created_at: "2022-10-18 05:42:04" },
  { order_id: 113, created_at: "2024-10-30 19:59:29" },
  { order_id: 114, created_at: "2023-08-02 16:19:49" },
  { order_id: 121, created_at: "2023-06-01 00:41:26" },
  { order_id: 122, created_at: "2024-02-25 15:18:09" },
  { order_id: 133, created_at: "2023-08-20 15:53:03" },
  { order_id: 144, created_at: "2025-04-28 21:56:14" },
  { order_id: 150, created_at: "2022-03-06 23:13:29" },
  { order_id: 156, created_at: "2024-08-04 21:52:01" },
  { order_id: 178, created_at: "2023-02-19 19:23:43" },
  { order_id: 182, created_at: "2023-09-21 16:09:12" },
  { order_id: 186, created_at: "2024-09-15 17:25:46" },
  { order_id: 193, created_at: "2023-02-15 11:50:53" },
  { order_id: 199, created_at: "2022-08-30 07:32:49" },
  { order_id: 202, created_at: "2025-02-22 11:28:26" },
  { order_id: 206, created_at: "2024-05-21 18:10:25" },
  { order_id: 211, created_at: "2023-08-02 02:59:39" },
  { order_id: 222, created_at: "2024-08-30 11:42:26" },
  { order_id: 231, created_at: "2024-09-29 05:22:20" },
  { order_id: 242, created_at: "2022-06-13 12:23:21" },
  { order_id: 253, created_at: "2023-01-18 07:27:57" },
  { order_id: 257, created_at: "2022-12-10 02:20:11" },
  { order_id: 263, created_at: "2023-06-08 01:06:30" },
  { order_id: 266, created_at: "2023-06-19 09:08:27" },
  { order_id: 269, created_at: "2023-06-10 16:22:24" },
  { order_id: 274, created_at: "2024-12-13 02:58:26" },
  { order_id: 300, created_at: "2024-04-18 20:52:07" },
];

const DISPATCHED_ORDERS = [
  { order_id: 25,  created_at: "2023-11-03 18:18:41" },
  { order_id: 53,  created_at: "2024-05-15 00:03:35" },
  { order_id: 55,  created_at: "2024-08-14 09:50:19" },
  { order_id: 58,  created_at: "2022-11-20 00:24:40" },
  { order_id: 66,  created_at: "2024-12-02 16:44:36" },
  { order_id: 68,  created_at: "2024-12-26 21:19:09" },
  { order_id: 77,  created_at: "2025-03-20 18:41:19" },
  { order_id: 100, created_at: "2023-03-03 13:20:21" },
  { order_id: 128, created_at: "2023-01-19 15:15:13" },
  { order_id: 129, created_at: "2023-02-11 05:10:19" },
  { order_id: 131, created_at: "2022-11-22 14:27:56" },
  { order_id: 140, created_at: "2023-06-23 16:56:45" },
  { order_id: 141, created_at: "2024-07-14 11:21:40" },
  { order_id: 143, created_at: "2025-07-11 21:46:15" },
  { order_id: 145, created_at: "2022-08-09 03:13:10" },
  { order_id: 148, created_at: "2024-08-03 16:14:41" },
  { order_id: 161, created_at: "2024-10-18 23:39:02" },
  { order_id: 163, created_at: "2025-07-21 07:55:08" },
  { order_id: 171, created_at: "2025-06-10 19:46:55" },
  { order_id: 172, created_at: "2023-10-13 09:15:41" },
  { order_id: 176, created_at: "2023-04-01 01:58:14" },
  { order_id: 181, created_at: "2024-07-15 10:11:50" },
  { order_id: 209, created_at: "2025-07-22 14:08:11" },
  { order_id: 212, created_at: "2022-08-11 04:03:11" },
  { order_id: 224, created_at: "2023-07-18 00:29:27" },
  { order_id: 227, created_at: "2023-08-18 18:16:44" },
  { order_id: 235, created_at: "2024-10-14 06:21:11" },
  { order_id: 239, created_at: "2025-06-14 19:24:44" },
  { order_id: 245, created_at: "2023-06-26 08:55:26" },
  { order_id: 247, created_at: "2022-02-04 11:10:54" },
  { order_id: 262, created_at: "2023-12-13 03:21:24" },
  { order_id: 267, created_at: "2022-06-24 10:52:09" },
  { order_id: 272, created_at: "2022-03-11 04:16:03" },
  { order_id: 293, created_at: "2024-07-22 05:21:13" },
  { order_id: 295, created_at: "2024-11-19 03:54:57" },
];

function addMinutes(dateStr, minutes) {
  const d = new Date(dateStr);
  d.setMinutes(d.getMinutes() + minutes);
  return d;
}

async function seed() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error("❌ MONGO_URI not set in .env");
    process.exit(1);
  }

  try {
    await connectDB();
  } catch {
    console.error("❌ Cannot connect to MongoDB.");
    console.error("   Start it with: brew services start mongodb-community");
    console.error(`   URI: ${mongoUri}`);
    process.exit(1);
  }

  await Driver.deleteMany({});
  await Delivery.deleteMany({});

  await Driver.insertMany(DRIVERS);

  const deliveries = [];
  let deliveryId = 1;
  let driverIdx = 0;

  for (const order of DELIVERED_ORDERS) {
    deliveries.push({
      delivery_id: deliveryId++,
      order_id: order.order_id,
      driver_id: (driverIdx % 15) + 1,
      status: "DELIVERED",
      assigned_at: addMinutes(order.created_at, 5),
      picked_at: addMinutes(order.created_at, 20),
      delivered_at: addMinutes(order.created_at, 45),
    });
    driverIdx++;
  }

  for (const order of DISPATCHED_ORDERS) {
    deliveries.push({
      delivery_id: deliveryId++,
      order_id: order.order_id,
      driver_id: (driverIdx % 15) + 1,
      status: "IN_TRANSIT",
      assigned_at: addMinutes(order.created_at, 5),
      picked_at: addMinutes(order.created_at, 20),
      delivered_at: null,
    });
    driverIdx++;
  }

  await Delivery.insertMany(deliveries);

  console.log(`✅ Seeded ${DRIVERS.length} drivers, ${deliveries.length} deliveries`);
  console.log(`   - DELIVERED: ${DELIVERED_ORDERS.length}`);
  console.log(`   - IN_TRANSIT: ${DISPATCHED_ORDERS.length}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
