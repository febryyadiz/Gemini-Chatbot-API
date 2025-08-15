const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// This will hold the conversation history to provide context to the AI
const conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to UI and history
  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', content: userMessage });
  input.value = '';

  // Show a thinking message and get a reference to it for later updates
  const thinkingMessageElement = appendMessage('bot', 'Thinking...');

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // Send the whole conversation history for context
      body: JSON.stringify({ messages: conversationHistory }),
    });

    if (!res.ok) {
      // Try to get a specific error message from the backend
      const errorData = await res.json().catch(() => ({ error: 'Failed to get response from server.' }));
      throw new Error(errorData.error || 'Server returned an error.');
    }

    const data = await res.json();

    if (data && data.result) {
      // Update the thinking message with the actual response
      thinkingMessageElement.textContent = data.result;
      // Add bot response to history. The backend expects the role to be 'model'.
      conversationHistory.push({ role: 'model', content: data.result });
    } else {
      thinkingMessageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Error:', error);
    // Update the thinking message with the error details
    thinkingMessageElement.textContent = error.message || 'Failed to get response from server.';
  }
});

/**
 * Appends a message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message content.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  // Scroll to the bottom of the chat box to show the latest message
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg; // Return the element to allow for modification
}
