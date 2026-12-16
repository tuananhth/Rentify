const MyRooms = () => {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-rent-text">Quản lý phòng trọ</h1>
          <p className="mt-1 text-sm text-rent-text-secondary">
            Danh sách các phòng trọ bạn đang đăng cho thuê.
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-rent-text-secondary">
        Chưa có phòng trọ nào được đăng.
      </div>
    </section>
  );
};

export default MyRooms;
