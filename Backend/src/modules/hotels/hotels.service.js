import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../lib/errors.js";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export async function listHotels({ q, location } = {}) {
  const where = {};

  if (location) {
    where.location = { contains: location, mode: "insensitive" };
  }

  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { location: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }

  const hotels = await prisma.hotel.findMany({
    where,
    include: {
      rooms: {
        select: {
          pricePerNight: true,
          type: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return hotels.map(({ rooms, ...hotel }) => ({
    ...hotel,
    roomCount: rooms.length,
    startingPricePerNight:
      rooms.length > 0 ? Math.min(...rooms.map((r) => r.pricePerNight)) : null,
    roomTypes: [...new Set(rooms.map((r) => r.type))],
  }));
}

export async function getHotelById(id) {
  const hotel = await prisma.hotel.findUnique({
    where: { id },
    include: {
      rooms: {
        orderBy: { roomNumber: "asc" },
      },
    },
  });

  if (!hotel) {
    throw new AppError(404, "Hotel not found");
  }

  return hotel;
}

export async function getHotelAvailability(id, { checkIn, checkOut, type, guests }) {
  const hotel = await prisma.hotel.findUnique({
    where: { id },
    select: { id: true, name: true, location: true },
  });

  if (!hotel) {
    throw new AppError(404, "Hotel not found");
  }

  const checkInDate = new Date(`${checkIn}T00:00:00.000Z`);
  const checkOutDate = new Date(`${checkOut}T00:00:00.000Z`);
  const nights = Math.round((checkOutDate.getTime() - checkInDate.getTime()) / MS_PER_DAY);
  const now = new Date();

  const roomWhere = {
    hotelId: id,
    ...(type ? { type } : {}),
    ...(guests ? { capacity: { gte: guests } } : {}),
    reservations: {
      none: {
        AND: [
          { checkIn: { lt: checkOutDate } },
          { checkOut: { gt: checkInDate } },
          {
            OR: [
              { status: "CONFIRMED" },
              {
                status: "PENDING",
                OR: [{ holdExpiresAt: null }, { holdExpiresAt: { gt: now } }],
              },
            ],
          },
        ],
      },
    },
  };

  const rooms = await prisma.room.findMany({
    where: roomWhere,
    orderBy: { roomNumber: "asc" },
  });

  return {
    hotel,
    checkIn,
    checkOut,
    nights,
    rooms: rooms.map((room) => ({
      ...room,
      priceTotal: room.pricePerNight * nights,
    })),
  };
}
