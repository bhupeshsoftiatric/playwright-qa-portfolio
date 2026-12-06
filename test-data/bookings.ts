// Public demo admin credentials published in the Restful Booker docs
export const apiAdmin = { username: 'admin', password: 'password123' };

export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  const unique = Date.now().toString().slice(-6);
  return {
    firstname: `QA${unique}`,
    lastname: 'Portfolio',
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: '2027-01-10', checkout: '2027-01-12' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
}
