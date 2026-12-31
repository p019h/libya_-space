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
