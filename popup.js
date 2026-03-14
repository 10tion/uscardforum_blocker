document.addEventListener('DOMContentLoaded', () => {
    const userList = document.getElementById('userList');
    const newUserInput = document.getElementById('newUserInput');
    const addBtn = document.getElementById('addBtn');

    // Render the list of blocked users
    function renderList() {
        chrome.storage.sync.get(['blockedUsers'], (result) => {
            const users = result.blockedUsers || [];
            userList.innerHTML = '';
            
            if (users.length === 0) {
                userList.innerHTML = '<li style="color: #888;">No users blocked yet.</li>';
                return;
            }

            users.forEach(username => {
                const li = document.createElement('li');
                li.textContent = username;
                
                const removeBtn = document.createElement('button');
                removeBtn.textContent = 'Unblock';
                removeBtn.className = 'remove';
                removeBtn.onclick = () => {
                    const updatedUsers = users.filter(u => u !== username);
                    chrome.storage.sync.set({ blockedUsers: updatedUsers }, renderList);
                };
                
                li.appendChild(removeBtn);
                userList.appendChild(li);
            });
        });
    }

    // Add a new user manually
    addBtn.onclick = () => {
        const newUser = newUserInput.value.trim();
        if (newUser) {
            chrome.storage.sync.get(['blockedUsers'], (result) => {
                const users = result.blockedUsers || [];
                if (!users.includes(newUser)) {
                    users.push(newUser);
                    chrome.storage.sync.set({ blockedUsers: users }, () => {
                        newUserInput.value = '';
                        renderList();
                    });
                }
            });
        }
    };

    renderList();
});