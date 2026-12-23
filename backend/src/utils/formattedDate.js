const formattedDate = (date) => {
  const newDate = new Date(date);

  // Định dạng lại ngày theo kiểu: "Ngày/tháng/năm giờ:phút:giây"
  const format = newDate.toLocaleString('vi-VN', {
    weekday: 'long',   // Hiển thị ngày trong tuần (ví dụ: Thứ Tư)
    year: 'numeric',   // Hiển thị năm đầy đủ (ví dụ: 2026)
    month: 'long',     // Hiển thị tháng (ví dụ: Tháng 12)
    day: 'numeric',    // Hiển thị ngày trong tháng
    hour: '2-digit',   // Hiển thị giờ theo định dạng 2 chữ số
    minute: '2-digit', // Hiển thị phút theo định dạng 2 chữ số
    second: '2-digit', // Hiển thị giây theo định dạng 2 chữ số
    hour12: false,     // Định dạng 24 giờ
  });

  return format;
}

export default formattedDate;