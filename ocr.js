// Tầng 1 - đọc chữ trong ảnh chụp màn hình NGAY TRÊN THIẾT BỊ bằng Tesseract (tesseract.js, mô hình học sâu LSTM tiếng Việt).
// Ảnh không gửi đi đâu. Thư viện đặt sẵn trong vendor/tesseract/ (chạy  python tools/cai_ocr.py  một lần để tải về).
(function (g) {
  const BASE = "vendor/tesseract/";
  let worker = null, loading = null;
  const loadScript = (src) => new Promise((ok, no) => {
    const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error("thieu_thu_vien")); document.head.appendChild(s);
  });
  async function getWorker(onProgress) {
    if (worker) return worker;
    if (!loading) loading = (async () => {
      if (!g.Tesseract) await loadScript(BASE + "tesseract.min.js");
      const abs = (p) => new URL(BASE + p, location.href).href; // đường dẫn đầy đủ, vì worker hiểu đường dẫn tương đối theo vị trí của nó
      worker = await g.Tesseract.createWorker("vie", 1, {
        workerPath: abs("worker.min.js"), corePath: abs("core/"), langPath: abs("lang"), gzip: false,
        workerBlobURL: false, // tạo worker từ tệp cùng trang, không dùng blob: (để chính sách bảo mật CSP của app vẫn chặt)
        logger: (m) => { if (onProgress && m && m.status === "recognizing text") onProgress(m.progress || 0); },
      });
      return worker;
    })().catch((e) => { loading = null; throw e; });
    return loading;
  }
  // Ảnh chụp màn hình điện thoại rất cao (≈ 1170 x 2532): thu nhỏ cạnh dài về 2000 điểm ảnh để đọc nhanh hơn
  async function prepare(file) {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    if (bmp.close) bmp.close();
    return c;
  }
  async function read(file, onProgress) {
    const w = await getWorker(onProgress);
    const { data } = await w.recognize(await prepare(file));
    return (data && data.text) || "";
  }
  g.EduShieldOCR = { read };
})(self);
