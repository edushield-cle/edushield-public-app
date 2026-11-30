// Gắn giao diện diễn tập vào trang; nếu chạy trong tiện ích thì báo cho nền (background) lên lịch lần sau.
(function () {
  const onSchedule = (st) => {
    try { if (globalThis.chrome && chrome.runtime && chrome.runtime.sendMessage) chrome.runtime.sendMessage({ type: "drillSchedule", next: st.next }); } catch (e) {}
  };
  EduShieldDrill.mount(document.getElementById("root"), { onSchedule });

  // Nút "← Màn hình chính": về giao diện chính của nơi đang chạy (tiện ích hoặc app web).
  const goHome = () => {
    if (location.protocol === "chrome-extension:") { location.href = "popup.html?full=1"; return; } // giao diện tiện ích, mở ngay trong tab này
    location.href = "index.html";
  };
  const back = document.getElementById("dBack");
  if (back) back.onclick = goHome;
})();
