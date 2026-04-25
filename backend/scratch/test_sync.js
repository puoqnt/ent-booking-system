import fetch from 'node-fetch';

async function test() {
  try {
    const res = await fetch("http://localhost:8080/api/schedules/recurring/sync", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test' // Might fail auth but let's see
      },
      body: JSON.stringify({
        doctorId: "f47ac10b-58cc-4372-a567-0e02b2c3d479", // fake UUID
        items: [
          { dayOfWeek: 1, session: "morning", isActive: true }
        ]
      })
    });
    const data = await res.json();
    console.log("Status:", res.status);
    console.dir(data, { depth: null });
  } catch (e) {
    console.error(e);
  }
}
test();
