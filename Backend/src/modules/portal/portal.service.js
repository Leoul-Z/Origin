import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../lib/errors.js";

function getTodayUtcDate() {
  const isoDate = new Date().toISOString().slice(0, 10);
  return new Date(`${isoDate}T00:00:00.000Z`);
}

function assertManagedHotelId(user) {
  if (!user.managedHotelId) {
    throw new AppError(403, "No managed hotel assigned to this account");
  }
  return user.managedHotelId;
}

export async function getPortalRooms(user) {
  const hotelId = assertManagedHotelId(user);
  const today = getTodayUtcDate();

  const hotel = await prisma.hotel.findUnique({
    where: { id: hotelId },
    select: { id: true, name: true, location: true },
  });

  if (!hotel) {
    throw new AppError(404, "Managed hotel not found");
  }

  const rooms = await prisma.room.findMany({
    where: { hotelId },
    orderBy: { roomNumber: "asc" },
    include: {
      reservations: {
        where: {
          status: "CONFIRMED",
          checkIn: { lte: today },
          checkOut: { gt: today },
        },
        take: 1,
        include: {
          booking: {
            select: {
              id: true,
              user: {
                select: {
                  id: true,
                  username: true,
                  email: true,
                  phone: true,
                },
              },
            },
          },
        },
      },
    },
  });

  return {
    hotel,
    date: today.toISOString().slice(0, 10),
    rooms: rooms.map(({ reservations, ...room }) => {
      const active = reservations[0] ?? null;
      return {
        ...room,
        occupancyStatus: active ? "Booked" : "Free",
        dueDate: active ? active.checkOut.toISOString().slice(0, 10) : null,
        currentReservation: active
          ? {
              id: active.id,
              bookingId: active.bookingId,
              checkIn: active.checkIn.toISOString().slice(0, 10),
              checkOut: active.checkOut.toISOString().slice(0, 10),
              guest: active.booking.user,
            }
          : null,
      };
    }),
  };
}

export async function getPortalReservations(user, { date, status } = {}) {
  const hotelId = assertManagedHotelId(user);

  const where = {
    room: { hotelId },
    ...(status ? { status } : {}),
  };

  if (date) {
    const targetDate = new Date(`${date}T00:00:00.000Z`);
    where.checkIn = { lte: targetDate };
    where.checkOut = { gt: targetDate };
  }

  const reservations = await prisma.hotelReservation.findMany({
    where,
    orderBy: [{ checkIn: "desc" }, { room: { roomNumber: "asc" } }],
    include: {
      room: {
        select: {
          id: true,
          roomNumber: true,
          type: true,
          pricePerNight: true,
        },
      },
      booking: {
        select: {
          id: true,
          status: true,
          totalAmount: true,
          currency: true,
          user: {
            select: {
              id: true,
              username: true,
              email: true,
              phone: true,
            },
          },
        },
      },
    },
  });

  return {
    reservations: reservations.map((r) => ({
      id: r.id,
      bookingId: r.bookingId,
      status: r.status,
      checkIn: r.checkIn.toISOString().slice(0, 10),
      checkOut: r.checkOut.toISOString().slice(0, 10),
      priceTotal: r.priceTotal,
      room: r.room,
      guest: r.booking.user,
    })),
  };
}
