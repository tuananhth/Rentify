const LandlordBookings = () => {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-rent-text">Yêu cầu đặt & xem phòng</h1>
      <p className="mt-1 text-sm text-rent-text-secondary">
        Xem và xử lý các yêu cầu từ người thuê phòng.
      </p>

      <div className="mt-6 rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-rent-text-secondary">
        Chưa có yêu cầu đặt phòng nào.
      </div>
    </section>
  );
};

export default LandlordBookings;
