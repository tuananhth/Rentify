const SplashLoading = () => {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white px-4">
      <div className="inline-flex overflow-hidden rounded-md border-2 border-rent-primary">
        <span className="bg-rent-primary px-3.5 py-1 text-xl font-extrabold tracking-wide text-white sm:text-2xl">
          RENT
        </span>
        <span className="bg-white px-3.5 py-1 text-xl font-extrabold tracking-wide text-rent-primary sm:text-2xl">
          HOUSE
        </span>
      </div>

      <div className="mt-5 h-1.5 w-64 max-w-[80vw] overflow-hidden rounded-full bg-rent-primary/20 sm:w-80">
        <div className="animate-splash-progress h-full w-1/2 rounded-full bg-rent-primary" />
      </div>

      <p className="mt-3.5 text-center text-sm font-medium text-rent-text-secondary sm:text-base">
        Giải pháp tìm phòng &amp; không gian sống chất lượng cao
      </p>
    </div>
  );
};

export default SplashLoading;
