(() => {
  "use strict";
  const translations = {
  "Playback controls": "\u0110i\u1ec1u khi\u1ec3n ph\u00e1t",
  "Background music": "Nh\u1ea1c n\u1ec1n",
  "Portfolio": "H\u1ed3 s\u01a1",
  "on vinyl.": "tr\u00ean \u0111\u0129a than.",
  "Start": "B\u1eaft \u0111\u1ea7u",
  "Curriculum": "Hồ sơ",
  "vitae.": "cá nhân.",
  "Personal portfolio on vinyl": "Portfolio cá nhân trên đĩa than",
  "Choose the crate to browse. Arrow keys browse sleeves. Enter picks up a sleeve or record. Drag the label to carry, drag the rim to turn, or press F to flip. Enter places a held record or lowers a seated record’s needle. Escape returns to the turntable, shelving a held record first.": "Chọn thùng để xem đĩa. Dùng phím mũi tên để lật bìa; Enter để nhấc bìa hoặc lấy đĩa. Kéo nhãn giữa để di đĩa, kéo vành để xoay hoặc bấm F để lật mặt. Enter đặt đĩa lên mâm hoặc hạ kim. Escape quay về mâm và cất đĩa nếu đang cầm.",
  "Interactive personal portfolio": "Portfolio cá nhân tương tác",
  "Interactive turntable and record crate": "Mâm và thùng đĩa tương tác",
  "Browse records": "Chọn đĩa",
  "Back to turntable": "Quay về mâm",
  "Lower needle": "Hạ kim",
  "Turntable volume": "Âm lượng mâm đĩa",
  "Drag up or right to increase. Use arrow keys for five percent steps. Click or press M to mute.": "Kéo lên hoặc sang phải để tăng âm lượng. Phím mũi tên chỉnh từng mức 5%. Bấm hoặc nhấn M để tắt tiếng.",
  "Playback position": "Vị trí phát",
  "Play audio": "Phát nhạc",
  "Preview border for playback": "Thử viền khi phát",
  "Off": "Tắt",
  "Record controls": "Điều khiển đĩa",
  "Lift needle": "Nhấc kim",
  "Flip record": "Lật đĩa",
  "Change record": "Đổi đĩa",
  "Previous sleeve": "Bìa trước",
  "Next sleeve": "Bìa tiếp theo",
  "Return to sleeve": "Cất vào bìa",
  "Read CV": "Đọc CV",
  "Return to turntable": "Quay về mâm đĩa",
  "Curriculum vitae.": "Hồ sơ cá nhân.",
  "Profile": "Hồ sơ",
  "Personal details": "Thông tin cá nhân",
  "About & skills": "Giới thiệu và kỹ năng",
  "About": "Giới thiệu",
  "Skills": "Kỹ năng",
  "Work": "Công việc",
  "Projects": "Dự án",
  "Experience": "Kinh nghiệm",
  "Education & Contact": "Học vấn và liên hệ",
  "Education": "Học vấn",
  "Contact & CV": "Liên hệ và CV",
  "Looking for": "Vị trí mong muốn",
  "Field of study": "Ngành học",
  "Current year": "Năm học",
  "Institution": "Trường",
  "Contact": "Liên hệ",
  "Download CV (PDF)": "Tải CV (PDF)",
  "No PDF attached yet.": "Chưa đính kèm PDF.",
  "[Full name]": "[Họ tên]",
  "[One-line introduction]": "[Một câu giới thiệu]",
  "[Target role]": "[Vị trí mong muốn]",
  "[Introduction from CV]": "[Giới thiệu từ CV]",
  "[Skill]": "[Kỹ năng]",
  "[Project name]": "[Tên dự án]",
  "[Objective, contribution and outcome]": "[Mục tiêu, đóng góp và kết quả]",
  "[Date]": "[Thời gian]",
  "[Next date]": "[Mốc tiếp theo]",
  "[Role or activity]": "[Vai trò hoặc hoạt động]",
  "[Details from CV]": "[Chi tiết từ CV]",
  "[Institution name]": "[Tên trường]",
  "[Email or contact link]": "[Email hoặc liên kết liên hệ]",
  "Take record": "Lấy đĩa",
  "Place record": "Đặt đĩa",
  "Lift {0} sleeve": "Nhấc bìa {0}",
  "Flip to {0}": "Lật sang mặt {0}",
  "Release to insert": "Thả để cất đĩa",
  "Sleeve opening": "Khe bìa",
  "Swipe or scroll through the sleeves. Tap one to lift it.": "Vuốt hoặc cuộn để xem bìa. Chạm để nhấc một bìa.",
  "Pull the vinyl straight out through the open edge.": "Kéo đĩa thẳng ra qua khe bìa.",
  "Release to slide the record into its sleeve.": "Thả để trượt đĩa vào bìa.",
  "Release to seat the record.": "Thả để đặt đĩa lên mâm.",
  "Drag to the spindle or sleeve opening · tap the jacket to put it back.": "Kéo tới trục hoặc khe bìa · chạm bìa để cất đĩa.",
  "Move the headshell onto the record.": "Đưa đầu kim lên đĩa.",
  "Silent preview": "Phát thử không tiếng",
  "Playing": "Đang phát",
  "Paused": "Đã tạm dừng",
  "Tap to enable audio": "Chạm để bật nhạc",
  "Audio unavailable · silent preview": "Không phát được nhạc · phát thử không tiếng",
  "{0} of {1}": "{0} trên {1}",
  "No content added yet.": "Chưa có nội dung.",
  "Seek to milestone {0}: {1}": "Tua đến mốc {0}: {1}",
  "Now playing {0}, face {1}. {2}": "Đang phát {0}, mặt {1}. {2}",
  "Browsing {0}.": "Đang xem {0}.",
  "{0}. Pull the record through the sleeve opening.": "{0}. Kéo đĩa ra qua khe bìa.",
  "{0}, face {1} is on the platter.": "{0}, mặt {1} đã ở trên mâm.",
  "Needle lifted.": "Đã nhấc kim.",
  "Face {0}: {1}": "Mặt {0}: {1}",
  "Face {0} is up. Lower the needle to read it.": "Đang ở mặt {0}. Hạ kim để đọc.",
  "Record shelved. Back at the turntable.": "Đã cất đĩa và quay về mâm.",
  "Record shelved. Browse another sleeve.": "Đã cất đĩa. Bạn có thể chọn bìa khác.",
  "Muted": "Đã tắt tiếng",
  "Volume {0}%": "Âm lượng {0}%",
  "Drag ↕ · Tap to mute/unmute": "Kéo ↕ · Chạm để bật/tắt tiếng",
  "Audio unavailable": "Chưa có tệp nhạc",
  "Border": "Viền",
  "Switch to light theme": "Chuyển sang giao diện sáng",
  "Switch to dark theme": "Chuyển sang giao diện tối",
  "Side {0}": "Mặt {0}",
  "RECORDS": "ĐĨA THAN",
  "Street beneath a cloudy sky": "Con phố dưới bầu trời nhiều mây",
  "Rooftops seen from above": "Những mái nhà nhìn từ trên cao",
  "Ornate roof against the sun": "Mái ngói chạm trổ dưới ánh mặt trời",
  "Profile & education": "Hồ sơ và Học vấn",
  "Profile & about": "Hồ sơ và Giới thiệu",
  "Frank, introspective, and highly committed.": "Thẳng thắn, hay tự nhìn nhận và có tinh thần cam kết cao.",
  "Skills & projects": "Kỹ năng và Dự án",
  "Skills & interests": "Kỹ năng và Sở thích",
  "Fluency in English, econometrics, data analytics, AI applications, and machine learning.": "Tiếng Anh thành thạo, kinh tế lượng, phân tích dữ liệu, ứng dụng AI và học máy.",
  "Applying Gradient Boosting and Random Forest methods to assess the importance of FDI in forecasting emissions. Responsible for data processing and modeling.": "Ứng dụng các phương pháp học máy Gradient Boosting và Random Forest để đánh giá tầm quan trọng của FDI trong dự báo phát thải. Phụ trách xử lý dữ liệu và xây dựng mô hình.",
  "Qualifications": "Chứng chỉ",
  "Experience & contact": "Kinh nghiệm và Liên hệ",
  "Third-year International Economics student": "Sinh viên năm 3 ngành Kinh tế quốc tế",
  "High-Quality Program, Cohort K63 · Foreign Trade University (FTU)": "Chương trình Chất lượng cao, khóa K63 · Đại học Ngoại thương (FTU)",
  "I’m interested in applying econometrics, artificial intelligence, and machine learning to economic research. I also have experience as a private tutor and an English teaching assistant.": "Tôi quan tâm đến việc ứng dụng kinh tế lượng, trí tuệ nhân tạo và học máy vào nghiên cứu kinh tế. Tôi cũng có kinh nghiệm làm gia sư tự do và trợ giảng tiếng Anh.",
  "Fluent English": "Tiếng Anh thành thạo",
  "Econometrics": "Kinh tế lượng",
  "Machine learning": "Học máy",
  "Artificial intelligence (AI)": "Trí tuệ nhân tạo (AI)",
  "Interests": "Sở thích",
  "Photography": "Nhiếp ảnh",
  "Travelling, trekking": "Du lịch, trekking",
  "Jazz and vinyls": "Nhạc jazz và đĩa than",
  "Applied Machine Learning Research Project on FDI and Emissions": "Dự án nghiên cứu ứng dụng học máy về FDI và phát thải",
  "Responsible for data processing and running models. The project is ongoing, with no final results yet.": "Phụ trách xử lý dữ liệu và chạy mô hình. Dự án đang thực hiện, chưa có kết quả cuối cùng.",
  "Experience & activities": "Kinh nghiệm & Hoạt động",
  "Freelance Private Tutor": "Gia sư tự do",
  "English Teaching Assistant — Apollo": "Trợ giảng tiếng Anh — Apollo",
  "Vitamin Smile Charity Club — Human Resources": "CLB thiện nguyện Vitamin Smile — Ban Nhân sự",
  "Education & qualifications": "Học vấn & Chứng chỉ",
  "Foreign Trade University (FTU)": "Đại học Ngoại thương (FTU)",
  "International Economics, High-Quality Program, Cohort K63 · Third year": "Kinh tế quốc tế, chương trình Chất lượng cao, khóa K63 · Năm 3",
  "Yên Hòa High School": "Trường THPT Yên Hòa",
  "IELTS — International English Language Testing System: overall band score of 7.5/9.0": "IELTS — International English Language Testing System: điểm tổng 7.5/9.0",
  "SAT — Standardized college admissions test: total score of 1500/1600": "SAT — Bài thi chuẩn hóa dùng trong tuyển sinh đại học: tổng điểm 1500/1600",
  "SACE — South Australian Certificate of Education: senior secondary qualification from South Australia": "SACE — South Australian Certificate of Education: chứng nhận giáo dục trung học phổ thông của bang Nam Úc"
};
  let lang = "en";
  try { if(localStorage.getItem("mat-b:language")==="vi") lang="vi"; } catch {}
  const translate = (key,...values) => (lang==="vi" ? translations[key] ?? key : key)
    .replace(/\{(\d+)\}/g,(_,i)=>values[i] ?? "");
  // Save the English source once; only elements explicitly marked as UI are translated.
  function apply() {
    document.documentElement.lang=lang;
    document.querySelectorAll("[data-ui]").forEach(el=>{
      if(el.dataset.ui==="")el.dataset.ui=el.textContent.trim();
      el.textContent=translate(el.dataset.ui);
    });
    document.querySelectorAll("[data-ui-label]").forEach(el=>{
      if(el.dataset.uiLabel==="")el.dataset.uiLabel=el.getAttribute("aria-label");
      el.setAttribute("aria-label",translate(el.dataset.uiLabel));
    });
    const button=document.getElementById("language-toggle");
    button.textContent=lang==="vi"?"EN":"VI";
    button.setAttribute("aria-label",lang==="vi"?"Switch to English":"Chuyển sang tiếng Việt");
    button.lang=lang==="vi"?"en":"vi";
  }
  window.PortfolioLocale={t:translate};
  apply();
  document.dispatchEvent(new Event("portfolio-languagechange"));
  const button=document.getElementById("language-toggle");
  button.hidden=false;
  button.addEventListener("click",()=>{
    lang=lang==="vi"?"en":"vi";
    try { localStorage.setItem("mat-b:language",lang); } catch {}
    apply();
    document.dispatchEvent(new Event("portfolio-languagechange"));
  });
})();
