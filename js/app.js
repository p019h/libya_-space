document.addEventListener('DOMContentLoaded', () => {
    const regionButtons = document.querySelectorAll('.region-btn');
    const regionSelection = document.querySelector('.region-selection');
    const chatInterface = document.querySelector('.chat-interface');
    const messageInput = document.querySelector('#messageInput');
    const sendButton = document.querySelector('#sendBtn');
    const messagesArea = document.querySelector('.messages-area');

    let selectedRegion = '';

    // اختيار المنطقة
    regionButtons.forEach(button => {
        button.addEventListener('click', () => {
            selectedRegion = button.getAttribute('data-region');
            regionSelection.style.display = 'none';
            chatInterface.style.display = 'flex';
            appendMessage('نظام', `تم الاتصال بغرفة: ${selectedRegion}. ابدأ الدردشة الآن.`);
        });
    });

    // إرسال الرسالة
    sendButton.addEventListener('click', sendMessage);
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    function sendMessage() {
        const text = messageInput.value.trim();
        if (text !== '') {
            appendMessage('أنت', text);
            messageInput.value = '';
        }
    }

    function appendMessage(sender, text) {
        const messageElement = document.createElement('div');
        messageElement.style.marginBottom = '10px';
        messageElement.innerHTML = `<strong>${sender}:</strong> ${text}`;
        messagesArea.appendChild(messageElement);
        messagesArea.scrollTop = messagesArea.scrollHeight;
    }
});
const questions = [
  "من وين من ليبيا؟",
  "شن جوّك اليوم؟",
  "شن هواياتك في وقت فراغك؟",
  "كم عمرك؟"
];

const chatInterface = document.getElementById('chat-interface');
// افترض أنك مجهز حاوية للأزرار مثلاً
const buttonContainer = document.createElement('div');
buttonContainer.style.display = 'flex';
buttonContainer.style.gap = '8px';
buttonContainer.style.padding = '5px';

questions.forEach(q => {
  const btn = document.createElement('button');
  btn.textContent = q;
  btn.style.padding = '8px 12px';
  btn.addEventListener('click', () => {
    // هنا نربطه بدالة إرسال الرسالة الحالية
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
      messageInput.value = q;
      const sendBtn = document.getElementById('sendBtn');
      if (sendBtn) sendBtn.click();
    }
  });
  buttonContainer.appendChild(btn);
});

if (chatInterface) {
  chatInterface.parentNode.insertBefore(buttonContainer, chatInterface);
}a
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>منصة الدردشة الليبية</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>

    <!-- الشريط العلوي والتنقل بين الغرف -->
    <header>
        <nav>
            <button class="nav-btn active" data-room="dating">شات التعارف</button>
            <button class="nav-btn" data-room="friendship">شات الصداقة</button>
            <button class="nav-btn" data-room="gaming">شات الألعاب</button>
        </nav>
        <div class="header-actions">
            <!-- زر التخطي -->
            <button id="skipBtn" class="action-btn skip">تخطي (Skip)</button>
            <!-- زر البلاغ -->
            <button id="reportBtn" class="action-btn report">إبلاغ</button>
        </div>
    </header>

    <!-- منطقة المحادثة الرئيسية -->
    <main id="chat-interface">
        <div id="messages-container"></div>

        <!-- زر إضافة صديق يظهر في شات الألعاب -->
        <div id="gaming-controls" class="room-control hidden">
            <button id="addFriendBtn" class="action-btn add-friend">إضافة صديق</button>
        </div>
    </main>

    <!-- واجهة الإرسال ومشاركة الوسائط -->
    <footer>
        <!-- شاشة معاينة الوسائط قبل الإرسال -->
        <div id="media-preview-tray" class="hidden">
            <img id="image-preview" src="" alt="معاينة">
            <button id="remove-media-btn">✕</button>
        </div>

        <form id="chat-form">
            <button type="button" id="upload-media-btn" title="مشاركة صورة">🖼️</button>
            <input type="file" id="media-input" accept="image/*" class="hidden">
            <input type="text" id="messageInput" placeholder="اكتب رسالتك هنا..." autocomplete="off">
            <button type="submit" id="sendBtn">إرسال</button>
        </form>
    </footer>

    <!-- نافذة الإبلاغ المنبثقة -->
    <div id="report-modal" class="modal hidden">
        <div class="modal-content">
            <h3>سبب البلاغ</h3>
            <select id="report-reason">
                <option value="spam">محتوى مزعج</option>
                <option value="inappropriate">محتوى غير لائق</option>
                <option value="harassment">مضايقة</option>
            </select>
            <button id="confirm-report">تأكيد البلاغ</button>
            <button id="close-modal">إلغاء</button>
        </div>
    </div>

    <script src="app.js"></script>
</body>
</html>

