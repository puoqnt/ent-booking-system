async function checkApi() {
  try {
    const baseUrl = "http://localhost:8080/api";
    
    // Lấy bác sĩ
    const docsRes = await fetch(`${baseUrl}/doctors`);
    if (!docsRes.ok) throw new Error(`HTTP error! status: ${docsRes.status}`);
    const doctors = await docsRes.json();
    const doctorId = doctors[0]?.id;
    
    if (!doctorId) {
      console.log("Không tìm thấy bác sĩ nào.");
      return;
    }

    const date = new Date().toISOString().split("T")[0];
    console.log(`Đang kiểm tra API cho Bác sĩ: ${doctorId}, Ngày: ${date}`);

    const res = await fetch(`${baseUrl}/timeslots/available?doctorId=${doctorId}&startDate=${date}&endDate=${date}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const slots = await res.json();

    console.log("--- PHẢN HỒI TỪ API ---");
    console.log(`Số lượng slot nhận được: ${slots.length}`);
    
    const startTimeMap = new Map();
    let dupCount = 0;
    slots.forEach(s => {
      if (startTimeMap.has(s.startTime)) {
        dupCount++;
        if (dupCount <= 5) {
          console.log(`PHÁT HIỆN TRÙNG LẶP TRONG API: ${s.startTime}`);
          console.log("Slot 1 ID:", startTimeMap.get(s.startTime).id);
          console.log("Slot 2 ID:", s.id);
        }
      } else {
        startTimeMap.set(s.startTime, s);
      }
    });

    console.log(`Tổng số trùng lặp startTime: ${dupCount}`);

    if (slots.length > 0) {
      console.log("Ví dụ slot đầu tiên:");
      console.log(`ID: ${slots[0].id} | Start: ${slots[0].startTime} | max: ${slots[0].maxPatients}`);
    }

  } catch (error) {
    console.error("Lỗi gọi API:", error.message);
  }
}

checkApi();
