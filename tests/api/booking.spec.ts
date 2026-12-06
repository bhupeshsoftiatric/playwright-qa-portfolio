import { test, expect } from '@playwright/test';
import { BookingApi } from '../../utils/apiClient';
import { buildBooking } from '../../test-data/bookings';

test.describe('Booking API (Restful Booker)', () => {
  test('health check responds @smoke', async ({ request }) => {
    const res = await request.get('/ping');
    expect(res.status()).toBe(201);
  });

  test('auth returns a token for valid credentials', async ({ request }) => {
    const token = await new BookingApi(request).token();
    expect(token).toMatch(/^\w+$/);
  });

  test('auth rejects bad credentials', async ({ request }) => {
    const res = await request.post('/auth', { data: { username: 'admin', password: 'wrong' } });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ reason: 'Bad credentials' });
  });

  test('full CRUD lifecycle of a booking @smoke', async ({ request }) => {
    const api = new BookingApi(request);
    const booking = buildBooking();

    // Create
    const created = await api.create(booking);
    expect(created.status()).toBe(200);
    const { bookingid, booking: echoed } = await created.json();
    expect(typeof bookingid).toBe('number');
    expect(echoed).toEqual(booking);

    // Read
    const fetched = await api.get(bookingid);
    expect(fetched.status()).toBe(200);
    expect(await fetched.json()).toEqual(booking);

    // Update (full)
    const token = await api.token();
    const updatedBooking = { ...booking, totalprice: 275, additionalneeds: 'Late checkout' };
    const updated = await api.update(bookingid, updatedBooking, token);
    expect(updated.status()).toBe(200);
    expect(await updated.json()).toEqual(updatedBooking);

    // Update (partial)
    const patched = await api.patch(bookingid, { firstname: 'Patched' }, token);
    expect(patched.status()).toBe(200);
    expect((await patched.json()).firstname).toBe('Patched');

    // Delete, then confirm it is gone
    const deleted = await api.delete(bookingid, token);
    expect(deleted.status()).toBe(201);
    expect((await api.get(bookingid)).status()).toBe(404);
  });

  test('delete without a token is forbidden', async ({ request }) => {
    const api = new BookingApi(request);
    const { bookingid } = await (await api.create(buildBooking())).json();
    const res = await api.delete(bookingid);
    expect(res.status()).toBe(403);
    // clean up
    await api.delete(bookingid, await api.token());
  });

  test('filter bookings by name returns the created booking', async ({ request }) => {
    const api = new BookingApi(request);
    const booking = buildBooking();
    const { bookingid } = await (await api.create(booking)).json();

    const res = await request.get('/booking', {
      params: { firstname: booking.firstname, lastname: booking.lastname },
    });
    expect(res.status()).toBe(200);
    const ids = (await res.json()).map((b: { bookingid: number }) => b.bookingid);
    expect(ids).toContain(bookingid);

    await api.delete(bookingid, await api.token());
  });

  test('unknown booking returns 404', async ({ request }) => {
    const res = await request.get('/booking/999999999');
    expect(res.status()).toBe(404);
  });

  test('response time for listing bookings is under 3s', async ({ request }) => {
    const start = Date.now();
    const res = await request.get('/booking');
    expect(res.ok()).toBeTruthy();
    expect(Date.now() - start).toBeLessThan(3000);
  });
});
