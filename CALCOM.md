# Cal.com bookings for PitchBook

Each field can use its own public Cal.com booking page. PitchBook shows six one-hour starts every night. Choose the evening on the calendar. Midnight and 01:00 are labeled with the following date. With a link set, PitchBook passes the requested date, time and Europe/Skopje time zone to Cal.com. Cal.com checks availability and handles attendee details and confirmation. PitchBook cannot change the hosted schedule or guarantee availability. An external link remains available if the embed fails. A field with no link keeps its local demo calendar. Existing demo bookings do not transfer to Cal.com.

## Set up one field first

1. Open [Cal.com event types](https://app.cal.com/event-types) and create a 60-minute event for the first field. Suggested title: **Gjimanzi · Gostivar**. Set the location to the field's real street address and remove any video meeting location.
2. For an example description, use “Rezervim për 60 minuta. Çmimi është 200 MKD. Pagesa bëhet në fushë.” Verify the price and payment policy before sharing the link.
3. Open [Availability](https://app.cal.com/availability) and set the time zone to **Europe/Skopje**. Enable Monday through Sunday. Give each day two intervals, **00:00–02:00** and **20:00–midnight**. Midnight at the end of the evening corresponds to 24:00. Apply this schedule to each event. Set duration and start time interval to 60 minutes, both buffers to zero and the booking window to unlimited for future dates. Check date overrides, minimum notice, booking limits and connected calendar conflicts. These can still make a slot unavailable.
4. Allow a single booking per slot. Keep attendee name and email for confirmations. Add a phone question only if the venue needs it. Use the actual cancellation and rescheduling policy.
5. Save and copy the event's public booking URL. A direct event URL looks like `https://cal.com/your-host/field-1` or `https://cal.com/team/your-team/field-1`. Use the event link, not an account dashboard URL. Public booking links work without an API key. The private [reservation dashboard](ADMIN.md) uses a server-side Cal.com API key to read bookings.

## Connect the fields

Gjimanzi uses its public Cal.com URL by default. Set CALCOM_FIELD_1 to override it, or set it to an empty string for demo mode. In VS Code, open the PitchBook folder containing package.json. Add the following lines to .env.local, preserving any settings already there. Paste the public links after the equals signs and leave unused entries blank.

```dotenv
CALCOM_FIELD_1=https://cal.com/arbr-demiri-ezpfbq/football-field-1
CALCOM_FIELD_2=
CALCOM_FIELD_3=
CALCOM_FIELD_4=
```

| Setting | Field in PitchBook | Suggested event slug | Current demo price per hour |
| --- | --- | --- | --- |
| CALCOM_FIELD_1 | Gjimanzi | football-field-1 | 200 MKD |
| CALCOM_FIELD_2 | Debresh Outdoor | debresh-outdoor | 300 MKD |
| CALCOM_FIELD_3 | Debresh Indoor | debresh-indoor | 400 MKD |
| CALCOM_FIELD_4 | Petre | petre | 500 MKD |

Run `npm install` and restart `npm run dev`. On /fushat, click a card to open the detail page at /fushat/1, /fushat/2, /fushat/3 or /fushat/4. Choose the evening and start time, then click **Rezervo Tani**. The displayed starts use local opening hours. Check live availability in Cal.com. Check the venue, price, time zone, duration and contact fields on desktop and mobile. For a hosted site, set the same variables in the hosting dashboard and rebuild.

## Verify independent availability

Separate event names or schedules alone do not guarantee that different fields can be booked at the same time. Use independent hosts or resources and conflict calendars for each field, subject to your Cal.com plan. Make sure one field's bookings block that same field while leaving the others available. If using a team, verify that each event books the intended resource.

Test with an authorized test booking before launch. For example, book field 1 at 20:00. Verify in a private browser window that 20:00 is unavailable for field 1 and still available for field 2. Cancel the test and verify that the time becomes available again.

## Customize

- Set your public profile name and logo in Cal.com. Edit locations, questions, schedules and booking policies in each event.
- The date and time picker is in app/components/booking/BookingPanel.tsx. The embedded calendar settings are in app/components/booking/CalBookingPanel.tsx. The booking form itself runs on Cal.com.
- Edit field names, cities, images and prices in lib/data/fields.ts. Gallery photos are illustrative. Replace the images under public/picture and update app/fushat/[id]/Gallery.tsx with actual venue photos when available. Prices are display text. This integration does not collect online payments or sync data to Supabase.
