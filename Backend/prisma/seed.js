import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const ROOMS = [
  { roomNumber: "101", type: "SINGLE", pricePerNight: 8500, capacity: 1 },
  { roomNumber: "102", type: "SINGLE", pricePerNight: 8500, capacity: 1 },
  { roomNumber: "103", type: "SINGLE", pricePerNight: 9000, capacity: 1 },
  { roomNumber: "104", type: "DOUBLE", pricePerNight: 13500, capacity: 2 },
  { roomNumber: "105", type: "DOUBLE", pricePerNight: 13500, capacity: 2 },
  { roomNumber: "106", type: "DOUBLE", pricePerNight: 14500, capacity: 2 },
  { roomNumber: "107", type: "DOUBLE", pricePerNight: 14500, capacity: 2 },
  { roomNumber: "108", type: "SUITE", pricePerNight: 24000, capacity: 4 },
  { roomNumber: "109", type: "SUITE", pricePerNight: 24000, capacity: 4 },
  { roomNumber: "110", type: "SUITE", pricePerNight: 28000, capacity: 4 },
];

async function main() {
  let hotel = await prisma.hotel.findFirst({
    where: { name: "Origin Hotel" },
  });

  if (!hotel) {
    hotel = await prisma.hotel.create({
      data: {
        name: "Origin Hotel",
        description:
          "Modern sanctuary in the heart of Addis Ababa with curated single, double, and suite rooms.",
        location: "Addis Ababa, Ethiopia",
      },
    });
  }

  for (const room of ROOMS) {
    await prisma.room.upsert({
      where: {
        hotelId_roomNumber: {
          hotelId: hotel.id,
          roomNumber: room.roomNumber,
        },
      },
      update: {
        type: room.type,
        pricePerNight: room.pricePerNight,
        capacity: room.capacity,
      },
      create: {
        hotelId: hotel.id,
        ...room,
      },
    });
  }

  const adminPasswordHash = await bcrypt.hash("Admin123!", 12);

  await prisma.user.upsert({
    where: { email: "admin@originhotel.com" },
    update: {
      role: "HOTEL_ADMIN",
      managedHotelId: hotel.id,
    },
    create: {
      username: "origin_admin",
      email: "admin@originhotel.com",
      phone: "+251911000001",
      passwordHash: adminPasswordHash,
      role: "HOTEL_ADMIN",
      managedHotelId: hotel.id,
    },
  });

  console.log(`Seeded ${hotel.name} (${ROOMS.length} rooms) and HOTEL_ADMIN.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
