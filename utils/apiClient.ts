import { APIRequestContext, expect } from '@playwright/test';
import { apiAdmin, Booking } from '../test-data/bookings';

export class BookingApi {
  constructor(private readonly request: APIRequestContext) {}

  async token(): Promise<string> {
    const res = await this.request.post('/auth', { data: apiAdmin });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.token, 'auth should return a token').toBeTruthy();
    return body.token as string;
  }

  create(booking: Booking) {
    return this.request.post('/booking', { data: booking });
  }

  get(id: number) {
    return this.request.get(`/booking/${id}`);
  }

  update(id: number, booking: Booking, token: string) {
    return this.request.put(`/booking/${id}`, { data: booking, headers: { Cookie: `token=${token}` } });
  }

  patch(id: number, partial: Partial<Booking>, token: string) {
    return this.request.patch(`/booking/${id}`, { data: partial, headers: { Cookie: `token=${token}` } });
  }

  delete(id: number, token?: string) {
    return this.request.delete(`/booking/${id}`, {
      headers: token ? { Cookie: `token=${token}` } : {},
    });
  }
}
