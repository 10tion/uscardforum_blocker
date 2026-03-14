let blockedUsers = [];

// Fetch the initial blocklist from Chrome Storage
chrome.storage.sync.get(['blockedUsers'], (result) => {
    blockedUsers = result.blockedUsers || [];
    processPosts();
});

// Listen for updates to the blocklist from the popup
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (changes.blockedUsers) {
        blockedUsers = changes.blockedUsers.newValue || [];
        processPosts();
    }
});

function processPosts() {
    // Discourse forum typical post container
    const posts = document.querySelectorAll('article, .topic-post');
    
    posts.forEach(post => {
        // Find the username element within the post
        const userLink = post.querySelector('.names span a, .username a');
        
        if (userLink) {
            const username = userLink.textContent.trim();
            
            // Hide the post if the user is blocked
            if (blockedUsers.includes(username)) {
                post.style.display = 'none';
            } else {
                post.style.display = ''; // Restore if unblocked
            }

            // Inject a block button if it doesn't exist yet
            const nameContainer = post.querySelector('.names');
            if (nameContainer && !nameContainer.querySelector('.ext-block-btn')) {
                const blockBtn = document.createElement('button');
                blockBtn.textContent = 'Block';
                blockBtn.className = 'ext-block-btn';
                blockBtn.style.cssText = 'margin-left: 8px; font-size: 11px; cursor: pointer; background: #e74c3c; color: white; border: none; border-radius: 3px; padding: 2px 5px;';
                
                blockBtn.onclick = (e) => {
                    e.preventDefault(); // Prevent navigating to the user's profile
                    if (!blockedUsers.includes(username)) {
                        blockedUsers.push(username);
                        chrome.storage.sync.set({ blockedUsers: blockedUsers }, () => {
                            processPosts(); // Re-render immediately
                        });
                    }
                };
                nameContainer.appendChild(blockBtn);
            }
        }
    });
}

// Observe the page for newly loaded posts (Infinite Scrolling)
const observer = new MutationObserver((mutations) => {
    let shouldProcess = false;
    for (const mutation of mutations) {
        if (mutation.addedNodes.length > 0) {
            shouldProcess = true;
            break;
        }
    }
    if (shouldProcess) {
        processPosts();
    }
});

observer.observe(document.body, { childList: true, subtree: true });