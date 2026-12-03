import { pool } from "../../config/db";

// 1. Book event ticket
const createBooking = async (
    payload: {
        event_id: number;
        tickets_booked: number;
    },
    attendeeId: number
) => {
    const { event_id, tickets_booked } = payload;

    // Validate input
    if (
        !Number.isInteger(event_id) ||
        event_id <= 0 ||
        !Number.isInteger(tickets_booked) ||
        tickets_booked <= 0
    ) {
        throw Object.assign(
            new Error("Valid event_id and tickets_booked are required"),
            { statusCode: 400 }
        );
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Find and lock the event
        const eventResult = await client.query(
            `SELECT *
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [event_id]
        );

        if (eventResult.rows.length === 0) {
            throw Object.assign(new Error("Event not found"), {
                statusCode: 404
            });
        }

        const event = eventResult.rows[0];

        // Organizer cannot book their own event
        if (Number(event.organizer_id) === attendeeId) {
            throw Object.assign(
                new Error("Organizers cannot book their own events"),
                { statusCode: 403 }
            );
        }

        // Check event date
        if (new Date(event.date).getTime() <= Date.now()) {
            throw Object.assign(
                new Error("Cannot book tickets for an event that has already passed"),
                { statusCode: 400 }
            );
        }

        // Check available seats
        if (event.available_seats < tickets_booked) {
            throw Object.assign(
                new Error("Insufficient available seats for this event"),
                { statusCode: 400 }
            );
        }

        // Calculate total price
        const totalPrice = Number(event.price) * tickets_booked;

        // Decrease available seats
        await client.query(
            `UPDATE events
             SET available_seats = available_seats - $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
            [tickets_booked, event_id]
        );

        // Insert booking
        const bookingResult = await client.query(
            `INSERT INTO bookings
             (event_id, attendee_id, tickets_booked, total_price, status)
             VALUES ($1, $2, $3, $4, 'confirmed')
             RETURNING *`,
            [event_id, attendeeId, tickets_booked, totalPrice]
        );

        await client.query("COMMIT");

        return bookingResult.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};


// 2. Get bookings of logged-in user
const getUserBookings = async (attendeeId: number) => {
    const result = await pool.query(
        `SELECT
            b.id,
            json_build_object(
                'id', e.id,
                'title', e.title,
                'date', e.date,
                'location', e.location
            ) AS event,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at
         FROM bookings b
         JOIN events e ON b.event_id = e.id
         WHERE b.attendee_id = $1
         ORDER BY b.created_at DESC`,
        [attendeeId]
    );

    return result.rows;
};


// 3. Cancel booking
const cancelBooking = async (
    bookingId: number,
    attendeeId: number
) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // First find the booking to get its event ID
        const initialResult = await client.query(
            `SELECT event_id
             FROM bookings
             WHERE id = $1`,
            [bookingId]
        );

        if (initialResult.rows.length === 0) {
            throw Object.assign(new Error("Booking not found"), {
                statusCode: 404
            });
        }

        const eventId = initialResult.rows[0].event_id;

        // Lock the event first to coordinate seat changes
        const eventResult = await client.query(
            `SELECT id, date
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [eventId]
        );

        if (eventResult.rows.length === 0) {
            throw Object.assign(new Error("Event not found"), {
                statusCode: 404
            });
        }

        // Lock and re-check the booking
        const bookingResult = await client.query(
            `SELECT *
             FROM bookings
             WHERE id = $1
             FOR UPDATE`,
            [bookingId]
        );

        if (bookingResult.rows.length === 0) {
            throw Object.assign(new Error("Booking not found"), {
                statusCode: 404
            });
        }

        const booking = bookingResult.rows[0];
        const event = eventResult.rows[0];

        // Check booking ownership
        if (Number(booking.attendee_id) !== attendeeId) {
            throw Object.assign(
                new Error("You are not allowed to cancel this booking"),
                { statusCode: 403 }
            );
        }

        // Check booking status
        if (booking.status === "cancelled") {
            throw Object.assign(
                new Error("This booking has already been cancelled"),
                { statusCode: 409 }
            );
        }

        // Cannot cancel after event has started
        if (new Date(event.date).getTime() <= Date.now()) {
            throw Object.assign(
                new Error("Cannot cancel a booking after the event has started"),
                { statusCode: 400 }
            );
        }

        // Update booking status
        const updatedBooking = await client.query(
            `UPDATE bookings
             SET status = 'cancelled',
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $1
             RETURNING *`,
            [bookingId]
        );

        // Restore available seats
        await client.query(
            `UPDATE events
             SET available_seats = available_seats + $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
            [booking.tickets_booked, eventId]
        );

        await client.query("COMMIT");

        return updatedBooking.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};


export const bookingService = {
    createBooking,
    getUserBookings,
    cancelBooking
};
