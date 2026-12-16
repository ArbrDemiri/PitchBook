# Cal.com bookings for PitchBook

Each field can use its own public Cal.com booking page. When a link is set, the field card opens Cal.com in a dark dialog with PitchBook's lime accent. Cal.com handles the slots, attendee details and confirmation. An external link remains available if the embed fails. A field with no link keeps its local demo calendar. Existing demo bookings do not transfer to Cal.com.

## Set up one field first

1. Open [Cal.com event types](https://app.cal.com/event-types) and create a 60-minute event for the first field. Suggested title: **Rezervo Fushën 1 · Gostivar**. Set the location to the field's real street address and remove any video meeting location.
2. For an example description, use “Rezervim për 60 minuta. Çmimi është 200 MKD. Pagesa bëhet në fushë.” Verify the price and payment policy before sharing the link.
3. In [Availability](https://app.cal.com/availability), choose Europe/Skopje. To match the demo, set opening hours from 10:00 to 22:00 on the days the field operates. Set the event's start time interval to 60 minutes and buffers to zero if back-to-back bookings are allowed. The last one-hour slot then starts at 21:00.
4. Allow a single booking per slot. Keep attendee name and email for confirmations. Add a phone question only if the venue needs it. Use the actual cancellation and rescheduling policy.
5. Save and copy the event's public booking URL. A direct event URL looks like `https://cal.com/your-host/field-1` or `https://cal.com/team/your-team/field-1`. Use the event link, not an account dashboard URL. No API key is required.

## Connect the fields

In VS Code, open the PitchBook folder containing package.json. Add the following lines to .env.local, preserving any settings already there. Paste the public links after the equals signs and leave unused entries blank.

```dotenv
CALCOM_FIELD_1=
CALCOM_FIELD_2=
CALCOM_FIELD_3=
CALCOM_FIELD_4=
```

| Setting | Field in PitchBook | Suggested event slug | Current demo price per hour |
| --- | --- | --- | --- |
| CALCOM_FIELD_1 | Gostivar | fusha-1-gostivar | 200 MKD |
| CALCOM_FIELD_2 | Tetovo | fusha-2-tetovo | 300 MKD |
| CALCOM_FIELD_3 | Ohrid | fusha-3-ohrid | 400 MKD |
| CALCOM_FIELD_4 | Skopje | fusha-4-skopje | 500 MKD |

Run `npm install` and restart `npm run dev`. On /fushat, click **Rezervo** on a configured card. Check the venue, price, time zone, duration and contact fields on desktop and mobile. For a hosted site, set the same variables in the hosting dashboard and rebuild.

## Verify independent availability

Separate event names or schedules alone do not guarantee that different fields can be booked at the same time. Use independent hosts or resources and conflict calendars for each field, subject to your Cal.com plan. Make sure one field's bookings block that same field while leaving the others available. If using a team, verify that each event books the intended resource.

Test with an authorized test booking before launch. For example, book field 1 at 19:00. Verify in a private browser window that 19:00 is unavailable for field 1 and still available for field 2. Cancel the test and verify that the time becomes available again.

## Customize

- Set your public profile name and logo in Cal.com. Edit locations, questions, schedules and booking policies in each event.
- The PitchBook dialog, color settings and month view are in app/components/booking/CalBookingDialog.tsx. The booking form itself runs on Cal.com.
- Edit field names, cities, images and prices in lib/data/fields.ts. Prices are display text. This integration does not collect online payments or sync data to Supabase.
