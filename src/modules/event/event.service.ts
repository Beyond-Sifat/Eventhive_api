import { pool } from "../../config/db";
interface CreateEventPayload {
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    price: number;
}

const createEventInDB = async (
    payload: CreateEventPayload,
    organizerId: number
) => {
    const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
    } = payload;

    if (
        !title || !description || !category ||
        !date || !location ||
        total_seats === undefined || price === undefined
    ) {
        throw Object.assign(new Error("All event fields are required"), {
            statusCode: 400
        });
    }

    if (!Number.isInteger(total_seats) || total_seats <= 0) {
        throw Object.assign(new Error("Total seats must be a positive integer"), {
            statusCode: 400
        });
    }

    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
        throw Object.assign(new Error("Price must be zero or greater"), {
            statusCode: 400
        });
    }

    if (Number.isNaN(Date.parse(date))) {
        throw Object.assign(new Error("Invalid event date"), {
            statusCode: 400
        });
    }

    const result = await pool.query(
        `INSERT INTO events
        (title, description, category, date, location,
         total_seats, available_seats, price, organizer_id)
         VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
         RETURNING *`,
        [title,description,category,date,location,total_seats,price,organizerId]
    );

    return result.rows[0];
};

// GET /api/v1/events
const getAllEvents = async (search?: string) => {
    const searchTerm = search?.trim()
        ? `%${search.trim()}%`
        : null;

    const result = await pool.query(
        `SELECT *
        FROM events
        WHERE (
            $1::text IS NULL
            OR title ILIKE $1
            OR description ILIKE $1
        )
        ORDER BY created_at DESC`,
        [searchTerm]
    );

    return result.rows;
};


// GET /api/v1/events/:id
const getSingleEvent = async (id: number) => {
    const result = await pool.query(
        `SELECT
            e.*,
            json_build_object(
                'id', u.id,
                'name', u.name,
                'email', u.email
            ) AS organizer
         FROM events e
         JOIN users u ON e.organizer_id = u.id
         WHERE e.id = $1`,
        [id]
    );

    if (result.rows.length === 0) {
        throw Object.assign(new Error("Event not found"), {
            statusCode: 404
        });
    }

    return result.rows[0];
};


// PATCH /api/v1/events/:id
const updateEvent = async (
    id: number,
    organizerId: number,
    payload: Partial<CreateEventPayload>
) => {
    const allowedFields = [
        "title",
        "description",
        "category",
        "date",
        "location",
        "total_seats",
        "price"
    ] as const;

    const providedFields = allowedFields.filter(
        field => payload[field] !== undefined
    );

    if (providedFields.length === 0) {
        throw Object.assign(new Error("At least one field is required for update"), {
            statusCode: 400
        });
    }

    // Validate supplied fields
    for (const field of ["title", "description", "category", "location"] as const) {
        if (payload[field] !== undefined && !payload[field]?.trim()) {
            throw Object.assign(new Error(`${field} cannot be empty`), {
                statusCode: 400
            });
        }
    }

    if (payload.date !== undefined && Number.isNaN(Date.parse(payload.date))) {
        throw Object.assign(new Error("Invalid event date"), {
            statusCode: 400
        });
    }

    if (
        payload.total_seats !== undefined &&
        (!Number.isInteger(payload.total_seats) || payload.total_seats <= 0)
    ) {
        throw Object.assign(new Error("Total seats must be a positive integer"), {
            statusCode: 400
        });
    }

    if (
        payload.price !== undefined &&
        (!Number.isFinite(Number(payload.price)) || Number(payload.price) < 0)
    ) {
        throw Object.assign(new Error("Price must be zero or greater"), {
            statusCode: 400
        });
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Lock the event while updating it
        const eventResult = await client.query(
            `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
            [id]
        );

        if (eventResult.rows.length === 0) {
            throw Object.assign(new Error("Event not found"), {
                statusCode: 404
            });
        }

        const event = eventResult.rows[0];

        // Check ownership
        if (event.organizer_id !== organizerId) {
            throw Object.assign(new Error("You are not allowed to update this event"), {
                statusCode: 403
            });
        }

        let availableSeats = event.available_seats;

        if (payload.total_seats !== undefined) {
            const soldResult = await client.query(
                `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
                 FROM bookings
                 WHERE event_id = $1 AND status = 'confirmed'`,
                [id]
            );

            const soldSeats = Number(soldResult.rows[0].sold);

            if (payload.total_seats < soldSeats) {
                throw Object.assign(
                    new Error("Total seats cannot be less than confirmed tickets sold"),
                    { statusCode: 400 }
                );
            }

            availableSeats = payload.total_seats - soldSeats;
        }

        const setClauses: string[] = [];
        const values: unknown[] = [];
        let parameterIndex = 1;

        for (const field of providedFields) {
            setClauses.push(`${field} = $${parameterIndex}`);
            values.push(payload[field]);
            parameterIndex++;
        }

        if (payload.total_seats !== undefined) {
            setClauses.push(`available_seats = $${parameterIndex}`);
            values.push(availableSeats);
            parameterIndex++;
        }

        setClauses.push(`updated_at = CURRENT_TIMESTAMP`);

        values.push(id);

        const updateResult = await client.query(
            `UPDATE events
             SET ${setClauses.join(", ")}
             WHERE id = $${parameterIndex}
             RETURNING *`,
            values
        );

        await client.query("COMMIT");

        return updateResult.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};


// DELETE /api/v1/events/:id
const deleteEvent = async (id: number, organizerId: number) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const eventResult = await client.query(
            `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
            [id]
        );

        if (eventResult.rows.length === 0) {
            throw Object.assign(new Error("Event not found"), {
                statusCode: 404
            });
        }

        const event = eventResult.rows[0];

        if (event.organizer_id !== organizerId) {
            throw Object.assign(new Error("You are not allowed to delete this event"), {
                statusCode: 403
            });
        }

        const bookingResult = await client.query(
            `SELECT id FROM bookings
             WHERE event_id = $1 AND status = 'confirmed'
             LIMIT 1`,
            [id]
        );

        if (bookingResult.rows.length > 0) {
            throw Object.assign(
                new Error("Cannot delete an event with confirmed bookings"),
                { statusCode: 400 }
            );
        }

        await client.query(
            `DELETE FROM events WHERE id = $1`,
            [id]
        );

        await client.query("COMMIT");

        return null;

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};


export const eventService = {
    createEventInDB,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent
};