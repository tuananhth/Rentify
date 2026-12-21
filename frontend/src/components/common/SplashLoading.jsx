const SplashLoading = () => {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white px-4">
      <img
        src="/images/logo.png"
        alt="Rentify Logo"
        className="w-40 h-auto object-contain"
      />

      <div className="mt-5 h-1.5 w-64 max-w-[80vw] overflow-hidden rounded-full bg-rent-primary/20 sm:w-80">
        <div className="animate-splash-progress h-full w-1/2 rounded-full bg-rent-primary" />
      </div>

      <p className="mt-3.5 text-center text-sm font-medium text-rent-text-secondary sm:text-base">
        Giải pháp tìm kiếm chất lượng cao
      </p>
    </div>
  );
};

export default SplashLoading;