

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
);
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
document.addEventListener('DOMContentLoaded', () => {
  const messageInput = document.getElementById('message-input');
  const sendButton = document.getElementById('send-btn');
  const messagesArea = document.getElementById('messages-container');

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
    messageElement.innerHTML = '<strong>${sender}:</strong> ${text}';
    messagesArea.appendChild(messageElement);
    messagesArea.scrollTop = messagesArea.scrollHeight;
  }

  if (sendButton) {
    sendButton.addEventListener('click', sendMessage);
  }

  if (messageInput) {
    messageInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') sendMessage();
    });
  }
});

